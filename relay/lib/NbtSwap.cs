using System;
using System.Collections.Generic;
using System.IO;
using System.IO.Compression;
using System.Security.Cryptography;
using System.Text;

namespace AetherforgeRelay
{
    public class NbtTag
    {
        public byte TypeId;
        public string Name;
        public object Value;
        public byte ListElementType;
    }

    public static class NbtSwap
    {
        // Exact match for Java's UUID.nameUUIDFromBytes(("OfflinePlayer:" + username).getBytes(UTF_8))
        public static string GetOfflineUuid(string username)
        {
            byte[] input = Encoding.UTF8.GetBytes("OfflinePlayer:" + username);
            byte[] hash;
            using (MD5 md5 = MD5.Create())
            {
                hash = md5.ComputeHash(input);
            }
            hash[6] = (byte)((hash[6] & 0x0F) | 0x30); // version 3
            hash[8] = (byte)((hash[8] & 0x3F) | 0x80); // IETF variant

            StringBuilder sb = new StringBuilder(36);
            for (int i = 0; i < 16; i++)
            {
                if (i == 4 || i == 6 || i == 8 || i == 10) sb.Append('-');
                sb.Append(hash[i].ToString("x2"));
            }
            return sb.ToString();
        }

        public static NbtTag ReadGzipNbt(string path)
        {
            byte[] raw;
            using (FileStream fs = File.OpenRead(path))
            {
                int b0 = fs.ReadByte();
                int b1 = fs.ReadByte();
                fs.Position = 0;
                if (b0 == 0x1F && b1 == 0x8B)
                {
                    using (GZipStream gz = new GZipStream(fs, CompressionMode.Decompress))
                    using (MemoryStream ms = new MemoryStream())
                    {
                        gz.CopyTo(ms);
                        raw = ms.ToArray();
                    }
                }
                else
                {
                    using (MemoryStream ms = new MemoryStream())
                    {
                        fs.CopyTo(ms);
                        raw = ms.ToArray();
                    }
                }
            }

            using (MemoryStream ms = new MemoryStream(raw))
            using (BinaryReader br = new BinaryReader(ms))
            {
                byte rootType = br.ReadByte();
                if (rootType != 10)
                    throw new InvalidDataException("Root NBT tag must be Compound (10), got " + rootType);
                string rootName = ReadString(br);
                NbtTag root = new NbtTag();
                root.TypeId = 10;
                root.Name = rootName;
                root.Value = ReadPayload(br, 10, root);
                return root;
            }
        }

        public static void WriteGzipNbt(string path, NbtTag root)
        {
            string tmpPath = path + ".tmp";
            using (FileStream fs = File.Create(tmpPath))
            using (GZipStream gz = new GZipStream(fs, CompressionMode.Compress))
            using (BinaryWriter bw = new BinaryWriter(gz))
            {
                bw.Write((byte)10);
                WriteString(bw, root.Name ?? "");
                WritePayload(bw, root);
            }

            if (File.Exists(path))
            {
                string oldPath = path + "_old";
                try
                {
                    if (File.Exists(oldPath)) File.Delete(oldPath);
                    File.Copy(path, oldPath, true);
                }
                catch { }
                File.Delete(path);
            }
            File.Move(tmpPath, path);
        }

        // Before launching LAN host: load playerdata/<uuid>.dat into level.dat -> Data.Player
        public static string PrepareLanWorld(string worldDir, string username)
        {
            string levelDat = Path.Combine(worldDir, "level.dat");
            if (!File.Exists(levelDat))
                return "NO_LEVEL_DAT";

            string uuid = GetOfflineUuid(username);
            string playerDataDir = Path.Combine(worldDir, "playerdata");
            string playerFile = Path.Combine(playerDataDir, uuid + ".dat");

            NbtTag root = ReadGzipNbt(levelDat);
            List<NbtTag> rootList = (List<NbtTag>)root.Value;
            NbtTag dataTag = FindChild(rootList, "Data");
            if (dataTag == null || dataTag.TypeId != 10)
                throw new InvalidDataException("level.dat is missing Data compound");

            List<NbtTag> dataList = (List<NbtTag>)dataTag.Value;
            RemoveChild(dataList, "Player");

            if (File.Exists(playerFile))
            {
                NbtTag pRoot = ReadGzipNbt(playerFile);
                NbtTag playerTag = new NbtTag();
                playerTag.TypeId = 10;
                playerTag.Name = "Player";
                playerTag.Value = pRoot.Value;
                dataList.Add(playerTag);
                WriteGzipNbt(levelDat, root);
                return "LOADED_PLAYER:" + uuid;
            }
            else
            {
                // First time this friend hosts in LAN: clear previous host's Data.Player so they spawn fresh!
                WriteGzipNbt(levelDat, root);
                return "FRESH_HOST:" + uuid;
            }
        }

        // After LAN host closes world: move level.dat -> Data.Player back to playerdata/<uuid>.dat
        public static string ExtractLanHost(string worldDir, string username)
        {
            string levelDat = Path.Combine(worldDir, "level.dat");
            if (!File.Exists(levelDat))
                return "NO_LEVEL_DAT";

            string uuid = GetOfflineUuid(username);
            string playerDataDir = Path.Combine(worldDir, "playerdata");
            if (!Directory.Exists(playerDataDir))
                Directory.CreateDirectory(playerDataDir);
            string playerFile = Path.Combine(playerDataDir, uuid + ".dat");

            NbtTag root = ReadGzipNbt(levelDat);
            List<NbtTag> rootList = (List<NbtTag>)root.Value;
            NbtTag dataTag = FindChild(rootList, "Data");
            if (dataTag == null || dataTag.TypeId != 10)
                return "NO_DATA_TAG";

            List<NbtTag> dataList = (List<NbtTag>)dataTag.Value;
            NbtTag playerTag = FindChild(dataList, "Player");
            if (playerTag == null || playerTag.TypeId != 10)
                return "NO_PLAYER_TAG:" + uuid;

            NbtTag playerRoot = new NbtTag();
            playerRoot.TypeId = 10;
            playerRoot.Name = "";
            playerRoot.Value = playerTag.Value;
            WriteGzipNbt(playerFile, playerRoot);

            RemoveChild(dataList, "Player");
            WriteGzipNbt(levelDat, root);
            return "EXTRACTED_PLAYER:" + uuid;
        }

        private static NbtTag FindChild(List<NbtTag> list, string name)
        {
            for (int i = 0; i < list.Count; i++)
            {
                if (list[i].Name == name) return list[i];
            }
            return null;
        }

        private static void RemoveChild(List<NbtTag> list, string name)
        {
            for (int i = list.Count - 1; i >= 0; i--)
            {
                if (list[i].Name == name) list.RemoveAt(i);
            }
        }

        private static short ReadInt16BE(BinaryReader br)
        {
            byte[] b = br.ReadBytes(2);
            return (short)((b[0] << 8) | b[1]);
        }

        private static ushort ReadUInt16BE(BinaryReader br)
        {
            byte[] b = br.ReadBytes(2);
            return (ushort)((b[0] << 8) | b[1]);
        }

        private static int ReadInt32BE(BinaryReader br)
        {
            byte[] b = br.ReadBytes(4);
            return (b[0] << 24) | (b[1] << 16) | (b[2] << 8) | b[3];
        }

        private static long ReadInt64BE(BinaryReader br)
        {
            byte[] b = br.ReadBytes(8);
            Array.Reverse(b);
            return BitConverter.ToInt64(b, 0);
        }

        private static void WriteInt16BE(BinaryWriter bw, short v)
        {
            bw.Write((byte)((v >> 8) & 0xFF));
            bw.Write((byte)(v & 0xFF));
        }

        private static void WriteUInt16BE(BinaryWriter bw, ushort v)
        {
            bw.Write((byte)((v >> 8) & 0xFF));
            bw.Write((byte)(v & 0xFF));
        }

        private static void WriteInt32BE(BinaryWriter bw, int v)
        {
            bw.Write((byte)((v >> 24) & 0xFF));
            bw.Write((byte)((v >> 16) & 0xFF));
            bw.Write((byte)((v >> 8) & 0xFF));
            bw.Write((byte)(v & 0xFF));
        }

        private static void WriteInt64BE(BinaryWriter bw, long v)
        {
            byte[] b = BitConverter.GetBytes(v);
            Array.Reverse(b);
            bw.Write(b);
        }

        private static string ReadString(BinaryReader br)
        {
            ushort len = ReadUInt16BE(br);
            if (len == 0) return "";
            byte[] b = br.ReadBytes(len);
            return Encoding.UTF8.GetString(b);
        }

        private static void WriteString(BinaryWriter bw, string s)
        {
            byte[] b = Encoding.UTF8.GetBytes(s ?? "");
            WriteUInt16BE(bw, (ushort)b.Length);
            bw.Write(b);
        }

        private static object ReadPayload(BinaryReader br, byte typeId, NbtTag holder)
        {
            switch (typeId)
            {
                case 1: return br.ReadSByte();
                case 2: return ReadInt16BE(br);
                case 3: return ReadInt32BE(br);
                case 4: return ReadInt64BE(br);
                case 5: return br.ReadBytes(4); // Raw BE float bytes (exact round-trip, preserves NaN/signed zero)
                case 6: return br.ReadBytes(8); // Raw BE double bytes (exact round-trip)
                case 7:
                {
                    int len = ReadInt32BE(br);
                    return br.ReadBytes(len);
                }
                case 8:
                {
                    // Store raw UTF-8 bytes so Modified UTF-8 sequences survive byte-for-byte
                    ushort len = ReadUInt16BE(br);
                    return br.ReadBytes(len);
                }
                case 9:
                {
                    byte elemType = br.ReadByte();
                    int count = ReadInt32BE(br);
                    holder.ListElementType = elemType;
                    List<NbtTag> items = new List<NbtTag>(count > 0 ? count : 0);
                    for (int i = 0; i < count; i++)
                    {
                        NbtTag item = new NbtTag();
                        item.TypeId = elemType;
                        item.Name = null;
                        item.Value = ReadPayload(br, elemType, item);
                        items.Add(item);
                    }
                    return items;
                }
                case 10:
                {
                    List<NbtTag> children = new List<NbtTag>();
                    while (true)
                    {
                        byte t = br.ReadByte();
                        if (t == 0) break;
                        string n = ReadString(br);
                        NbtTag child = new NbtTag();
                        child.TypeId = t;
                        child.Name = n;
                        child.Value = ReadPayload(br, t, child);
                        children.Add(child);
                    }
                    return children;
                }
                case 11:
                {
                    int len = ReadInt32BE(br);
                    return br.ReadBytes(len * 4); // Raw BE int32 array bytes
                }
                case 12:
                {
                    int len = ReadInt32BE(br);
                    return br.ReadBytes(len * 8); // Raw BE int64 array bytes
                }
                default:
                    throw new InvalidDataException("Unknown NBT tag type: " + typeId);
            }
        }

        private static void WritePayload(BinaryWriter bw, NbtTag tag)
        {
            switch (tag.TypeId)
            {
                case 1: bw.Write((sbyte)tag.Value); break;
                case 2: WriteInt16BE(bw, (short)tag.Value); break;
                case 3: WriteInt32BE(bw, (int)tag.Value); break;
                case 4: WriteInt64BE(bw, (long)tag.Value); break;
                case 5: bw.Write((byte[])tag.Value); break;
                case 6: bw.Write((byte[])tag.Value); break;
                case 7:
                {
                    byte[] arr = (byte[])tag.Value;
                    WriteInt32BE(bw, arr.Length);
                    bw.Write(arr);
                    break;
                }
                case 8:
                {
                    byte[] rawStr = (byte[])tag.Value;
                    WriteUInt16BE(bw, (ushort)rawStr.Length);
                    bw.Write(rawStr);
                    break;
                }
                case 9:
                {
                    List<NbtTag> items = (List<NbtTag>)tag.Value;
                    bw.Write(tag.ListElementType);
                    WriteInt32BE(bw, items.Count);
                    for (int i = 0; i < items.Count; i++)
                    {
                        WritePayload(bw, items[i]);
                    }
                    break;
                }
                case 10:
                {
                    List<NbtTag> children = (List<NbtTag>)tag.Value;
                    for (int i = 0; i < children.Count; i++)
                    {
                        NbtTag c = children[i];
                        bw.Write(c.TypeId);
                        WriteString(bw, c.Name ?? "");
                        WritePayload(bw, c);
                    }
                    bw.Write((byte)0);
                    break;
                }
                case 11:
                {
                    byte[] rawInts = (byte[])tag.Value;
                    WriteInt32BE(bw, rawInts.Length / 4);
                    bw.Write(rawInts);
                    break;
                }
                case 12:
                {
                    byte[] rawLongs = (byte[])tag.Value;
                    WriteInt32BE(bw, rawLongs.Length / 8);
                    bw.Write(rawLongs);
                    break;
                }
                default:
                    throw new InvalidDataException("Unknown NBT tag type: " + tag.TypeId);
            }
        }
    }
}
