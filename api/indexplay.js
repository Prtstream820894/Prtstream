export default async function handler(req, res) {
  if (!("prtstream" in req.query)) {
    return res
      .status(403)
      .send(
        "❌ Access Denied ! Yah Link Sirf Prtstream App Me Chalenga Copy Karo Link Ko Or PrtStream Me jake Paste Karo"
      );
  }

  try {
    const url1 = "https://lucky-hat-6f1c.poonamchouhan076.workers.dev/";
    const url2 = "https://raw.githubusercontent.com/Prtstream820894/New-pr-movies-/refs/heads/main/playlist.m3u";
    const url3 = "https://raw.githubusercontent.com/Prtstream820894/Prtlive_stream/refs/heads/main/playlist.m3u"; // Nayi playlist add ki gayi hai
    const url4 = "https://raw.githubusercontent.com/poonamchouhan828/xnxx/refs/heads/main/playlist.m3u"; // Nayi NCC playlist add k
    const url5 = "https://raw.githubusercontent.com/PRTSTREAM/Duplalist/refs/heads/main/playlist.m3u";
    const url6 = "https://toffybd-queen-b093.prtstream.workers.dev/";
    const url7 = "https://raw.githubusercontent.com/sm-monirulislam/SM-IPTV/refs/heads/main/ottpl_sm.m3u";
    const url8 = "https://plutot-tv.prtstream.workers.dev/";

    const ONE_MINUTE = 60000;

    const fetchWithTimeout = async (url, ms = ONE_MINUTE) => {
      if (!url) return "";

      const controller = new AbortController();
      const id = setTimeout(() => controller.abort(), ms);

      try {
        const isUrl3 = url === url3;
        const separator = url.includes("?") ? "&" : "?";
        const cacheBuster = isUrl3
          ? `${separator}nocache=${Date.now()}&r=${Math.random()}`
          : `${separator}t=${Date.now()}`;

        const response = await fetch(url + cacheBuster, {
          signal: controller.signal,
          headers: {
            "Cache-Control": "no-cache, no-store, max-age=0",
            Pragma: "no-cache",
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
          },
          ...(isUrl3 && {
            cf: {
              cacheTtl: 0,
              cacheEverything: false,
            },
          }),
        });

        if (!response.ok) {
          console.error(`Skipping ${url}: HTTP ${response.status}`);
          return "";
        }

        return await response.text();
      } catch (err) {
        console.error(`Skipping ${url}: ${err.message}`);
        return "";
      } finally {
        clearTimeout(id);
      }
    };

    const responses = await Promise.all([
      fetchWithTimeout(url1, ONE_MINUTE),
      fetchWithTimeout(url2, ONE_MINUTE),
      fetchWithTimeout(url3, ONE_MINUTE),
      fetchWithTimeout(url4, ONE_MINUTE),
      fetchWithTimeout(url5, ONE_MINUTE),
      fetchWithTimeout(url6, ONE_MINUTE),
      fetchWithTimeout(url7, ONE_MINUTE),
      fetchWithTimeout(url8, ONE_MINUTE),
    ]);

    let finalPlaylist = "";
    let hasMainHeader = false;

    for (let i = 0; i < responses.length; i++) {
      const rawData = responses[i];
      if (!rawData || !rawData.trim()) {
        // 1 minute me data nahi aaya ya empty hai -> skip
        continue;
      }

      const normalized = rawData.replace(/\r/g, "").trim();
      if (!normalized) continue;

      if (!hasMainHeader) {
        finalPlaylist = normalized.startsWith("#EXTM3U")
          ? normalized
          : "#EXTM3U\n" + normalized;
        hasMainHeader = true;
      } else {
        const cleaned = normalized.replace(/#EXTM3U/gi, "").trim();
        if (cleaned) {
          finalPlaylist += "\n" + cleaned;
        }
      }
    }

    if (!finalPlaylist.trim()) {
      return res.status(502).send("Koi bhi playlist 1 minute me load nahi ho saki");
    }

    res.setHeader("Content-Type", "application/vnd.apple.mpegurl");
    res.setHeader(
      "Cache-Control",
      "no-store, no-cache, must-revalidate, proxy-revalidate"
    );
    res.setHeader("Cloudflare-CDN-Cache-Control", "no-store");
    res.setHeader("Pragma", "no-cache");
    res.setHeader("Expires", "0");

    res.status(200).send(finalPlaylist.trim());
  } catch (error) {
    console.error(error);
    res.status(500).send("Server Error");
  }
}
