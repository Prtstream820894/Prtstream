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
    const url3 = "https://raw.githubusercontent.com/Prtstream820894/Prtlive_stream/refs/heads/main/playlist.m3u";
    const url4 = "https://raw.githubusercontent.com/poonamchouhan828/xnxx/refs/heads/main/playlist.m3u";
    const url5 = "https://raw.githubusercontent.com/PRTSTREAM/Duplalist/refs/heads/main/playlist.m3u";
    const url6 = "https://toffybd-queen-b093.prtstream.workers.dev/";
    const url7 = "https://raw.githubusercontent.com/sm-monirulislam/SM-IPTV/refs/heads/main/ottpl_sm.m3u";

    const fetchWithTimeout = async (url, ms = 10000, label = "playlist") => {
      if (!url) return { text: "", error: `${label}: empty URL` };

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

        const text = await response.text();

        if (!response.ok) {
          console.error(`${label} HTTP ${response.status} from ${url}:`, text.slice(0, 200));
          return { text: "", error: `${label} failed with HTTP ${response.status}` };
        }

        if (!text || !text.trim()) {
          return { text: "", error: `${label} returned an empty response` };
        }

        return { text, error: null };
      } catch (err) {
        const reason = err.name === "AbortError" ? `timed out after ${ms}ms` : err.message;
        console.error(`Fetch failed for ${label} (${url}):`, reason);
        return { text: "", error: `${label} (${url}) ${reason}` };
      } finally {
        clearTimeout(id);
      }
    };

    const results = await Promise.all([
      fetchWithTimeout(url1, 25000, "Main playlist (url1)"),
      fetchWithTimeout(url2, 30000, "url2"),
      fetchWithTimeout(url3, 20000, "url3"),
      fetchWithTimeout(url4, 20000, "url4"),
      fetchWithTimeout(url5, 20000, "url5"),
      fetchWithTimeout(url6, 20000, "url6"),
      fetchWithTimeout(url7, 20000, "url7"),
    ]);

    const mainResult = results[0];
    if (!mainResult.text.trim()) {
      return res.status(502).send(`Main playlist failed: ${mainResult.error || "unknown error"}`);
    }

    let finalPlaylist = mainResult.text.replace(/\r/g, "").trim();
    if (!finalPlaylist.startsWith("#EXTM3U")) {
      finalPlaylist = "#EXTM3U\n" + finalPlaylist;
    }

    for (let i = 1; i < results.length; i++) {
      const rawData = results[i].text;

      if (rawData && rawData.trim()) {
        const cleaned = rawData
          .replace(/#EXTM3U/gi, "")
          .replace(/\r/g, "")
          .trim();

        if (cleaned) {
          finalPlaylist += "\n" + cleaned;
        }
      }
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
