export default {
  async fetch(request, env, ctx) {
    const playlistUrl = "https://prtstream.vercel.app/api/indexplay?prtstream";
    const fetchOptions = {
      headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)" },
    };

    try {
      const res1 = await fetch(playlistUrl, fetchOptions).catch(() => null);
      if (!res1 || !res1.ok) {
        return new Response("Failed to fetch original playlist", { status: res1 ? res1.status : 500 });
      }
      const text = await res1.text();
      const lines = text.split(/\r?\n/);
      let headerLines = [];
      let channels = [];
      let currentChannel = null;

      for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;
        if (line.startsWith("#EXTM3U")) { headerLines.push(line); continue; }
        if (line.startsWith("#") && !line.startsWith("#EXTINF") && !line.startsWith("#EXTVLCOPT") && !line.startsWith("#EXTHTTP") && !line.startsWith("#KODIPROP") && channels.length === 0) {
          headerLines.push(line); continue;
        }
        if (line.startsWith("#EXTINF:")) {
          if (currentChannel) channels.push(currentChannel);
          const groupMatch = line.match(/group-title=["']([^"']+)["']/i);
          currentChannel = { extinf: line, groupTitle: groupMatch ? groupMatch[1] : "", extraMetadata: [], url: "" };
        } else if (currentChannel) {
          if (line.startsWith("#")) currentChannel.extraMetadata.push(line);
          else { currentChannel.url = line; channels.push(currentChannel); currentChannel = null; }
        }
      }
      if (currentChannel) channels.push(currentChannel);

      const targetLiveKey = "✨✦ʟɪᴠᴇ ᴇᴠᴇɴᴛꜱ✦✨";
      const targetLiveStreamKey = "✨✦ʟɪᴠᴇ ꜱᴛʀᴇᴀᴍ✦✨";
      const new4kKey = "🎬 new 4k";

      // Standard Group Order (🎬 new 4k ke turant baad dynamic ${groupName} STREAM groups aayenge)
      const groupOrder = [
        targetLiveKey,
        targetLiveStreamKey,
        "new movies",
        new4kKey,
        "Sony Channels ",
        "latest movies",
        "filmyfy latest",
        "highlights",
        "✨Upcoming Events✨",
        "sports",
        "south",
        "bollywood movies",
        "hollywood movies",
        "web series",
        "tv show",
        "entertainment",
        "movies",
        "music",
        "news",
        "kids"
      ];

      // Adult / 18+ specific groups
      const adultGroups = ["🫦Adult", "🔞18+", "🔞Porn"];
      const allGroups = [...groupOrder, ...adultGroups];

      let groupedChannels = {};
      for (let j = 0; j < allGroups.length; j++) groupedChannels[allGroups[j]] = [];

      // 🎬 new 4k ke neeche aane wale dynamic `❚█══🔴 ${groupName} STREAM══█❚` groups
      let customStreamGroups = {};
      let customStreamOrder = [];

      let otherChannels = [];

      const formatCustomStreamGroup = (rawGroup) => {
        const cleaned = rawGroup
          .replace(/❚█══🔴|══█❚/g, "")
          .replace(/\bstream\b/gi, "")
          .replace(/\s+/g, " ")
          .trim()
          .toUpperCase();
        const groupName = cleaned || "CUSTOM";
        return `❚█══🔴 ${groupName} STREAM══█❚`;
      };

      for (let i = 0; i < channels.length; i++) {
        const ch = channels[i];
        const rawGroup = ch.groupTitle.trim();
        const groupLower = rawGroup.toLowerCase();

        const updateGroup = (newGroup) => {
          if (/group-title=["'][^"']+["']/i.test(ch.extinf)) {
            ch.extinf = ch.extinf.replace(/group-title=["'][^"']+["']/i, `group-title="${newGroup}"`);
          } else {
            ch.extinf = ch.extinf.replace(/#EXTINF:/i, `#EXTINF:-1 group-title="${newGroup}" `);
          }
        };

        if (groupLower.includes("upcoming")) {
          updateGroup("✨Upcoming Events✨");
          groupedChannels["✨Upcoming Events✨"].push(ch);
        } else if (groupLower.includes("live stream") || groupLower.includes("ʟɪᴠᴇ ꜱᴛʀᴇᴀᴍ")) {
          updateGroup(targetLiveStreamKey);
          groupedChannels[targetLiveStreamKey].push(ch);
        } else if (groupLower.includes("stream") || groupLower.includes("ꜱᴛʀᴇᴀᴍ")) {
          const formattedGroup = formatCustomStreamGroup(rawGroup);
          updateGroup(formattedGroup);
          if (!customStreamGroups[formattedGroup]) {
            customStreamGroups[formattedGroup] = [];
            customStreamOrder.push(formattedGroup);
          }
          customStreamGroups[formattedGroup].push(ch);
        } else if (groupLower.includes("live") || groupLower.includes("event") || groupLower.includes("ʟɪᴠᴇ") || groupLower.includes("ᴇᴠᴇɴᴛ")) {
          updateGroup(targetLiveKey);
          groupedChannels[targetLiveKey].push(ch);
        } else if (groupLower.includes("porn") || groupLower.includes("xxx") || groupLower.includes("sex")) {
          updateGroup("🔞Porn");
          groupedChannels["🔞Porn"].push(ch);
        } else if (groupLower.includes("18+")) {
          updateGroup("🔞18+");
          groupedChannels["🔞18+"].push(ch);
        } else if (groupLower.includes("adult")) {
          updateGroup("🫦Adult");
          groupedChannels["🫦Adult"].push(ch);
        } else if (groupLower === "sports") groupedChannels["sports"].push(ch);
        else if (groupLower.includes("new movies")) groupedChannels["new movies"].push(ch);
        else if (groupLower.includes("🎬 new 4k") || groupLower.includes("hub movies")) {
          updateGroup(new4kKey);
          groupedChannels[new4kKey].push(ch);
        } else if (groupLower.includes("sony channels")) {
          updateGroup("Sony Channels ");
          groupedChannels["Sony Channels "].push(ch);
        } else if (groupLower.includes("latest movies")) groupedChannels["latest movies"].push(ch);
        else if (groupLower.includes("filmyfy latest")) groupedChannels["filmyfy latest"].push(ch);
        else {
          if (groupLower.includes("highlights")) groupedChannels["highlights"].push(ch);
          else if (groupLower.includes("south")) groupedChannels["south"].push(ch);
          else if (groupLower.includes("bollywood")) groupedChannels["bollywood movies"].push(ch);
          else if (groupLower.includes("hollywood")) groupedChannels["hollywood movies"].push(ch);
          else if (groupLower.includes("web series")) groupedChannels["web series"].push(ch);
          else if (groupLower.includes("tv show")) groupedChannels["tv show"].push(ch);
          else if (groupLower.includes("entertainment")) groupedChannels["entertainment"].push(ch);
          else if (groupLower.includes("movies")) groupedChannels["movies"].push(ch);
          else if (groupLower.includes("music")) groupedChannels["music"].push(ch);
          else if (groupLower.includes("news")) groupedChannels["news"].push(ch);
          else if (groupLower.includes("kids")) groupedChannels["kids"].push(ch);
          else otherChannels.push(ch);
        }
      }

      let output = [headerLines.length > 0 ? headerLines.join("\n") : "#EXTM3U"];

      const appendChannelList = (chList) => {
        for (let j = 0; j < chList.length; j++) {
          const ch = chList[j];
          output.push(ch.extinf);
          if (ch.extraMetadata.length > 0) output.push(ch.extraMetadata.join("\n"));
          output.push(ch.url);
        }
      };

      // 1. Pehle normal groups print honge (🎬 new 4k ke turant baad customStreamOrder)
      for (let i = 0; i < groupOrder.length; i++) {
        const key = groupOrder[i];
        appendChannelList(groupedChannels[key]);

        if (key === new4kKey) {
          for (let s = 0; s < customStreamOrder.length; s++) {
            appendChannelList(customStreamGroups[customStreamOrder[s]]);
          }
        }
      }

      // 2. Phir other/uncategorized channels print honge
      appendChannelList(otherChannels);

      // 3. Sabse Last mein Adult / 18+ / Porn groups print honge
      for (let i = 0; i < adultGroups.length; i++) {
        appendChannelList(groupedChannels[adultGroups[i]]);
      }

      return new Response(output.join("\n"), {
        headers: { "Content-Type": "application/x-mpegurl", "Access-Control-Allow-Origin": "*", "Cache-Control": "public, max-age=120" },
      });
    } catch (error) {
      return new Response("Error: " + error.message, { status: 500 });
    }
  }
};
