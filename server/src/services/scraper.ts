
import axios from "axios";
import * as cheerio from "cheerio";
import { validatePublicUrl } from "../utils/urlSafety";

export interface SiteData {
  title: string;
  description: string;
  headings: string[];
}

export async function scrapeWebsite(input: string): Promise<SiteData> {
  let currentUrl = (await validatePublicUrl(input)).toString();
  let response;

  for (let redirects = 0; redirects <= 5; redirects++) {
    response = await axios.get(currentUrl, {
      timeout: 10000,
      maxRedirects: 0,
      maxContentLength: 5 * 1024 * 1024,
      responseType: "text",
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36",
      },
      validateStatus: (status) =>
        (status >= 200 && status < 300) ||
        [301, 302, 303, 307, 308].includes(status),
    });

    if (response.status >= 200 && response.status < 300) {
      break;
    }

    const location = response.headers.location;

    if (!location || redirects === 5) {
      throw new Error("Website redirected too many times or returned an invalid redirect");
    }

    const nextUrl = new URL(location, currentUrl).toString();
    currentUrl = (await validatePublicUrl(nextUrl)).toString();
  }

  if (!response || response.status < 200 || response.status >= 300) {
    throw new Error("Unable to retrieve website content");
  }

  const $ = cheerio.load(response.data);

  const title = $("title").text().trim() || "";
  const description =
    $('meta[name="description"]').attr("content")?.trim() || "";

  const headings = $("h1, h2, h3")
    .map((_, el) => $(el).text().trim())
    .get();

  return { title, description, headings };
}
