import { baseName, dateFromName, jpegSize, parseFolderListing, titlesFor } from "@/lib/auditions";

const entry = (id: string, title: string, type: string) =>
  `<div class="flip-entry" id="entry-${id}" tabindex="0" role="link"><div class="flip-entry-info"><a href="https://drive.google.com/file/d/${id}/view?usp=drive_web" target="_blank"><div class="flip-entry-visual"><div class="flip-entry-visual-card"><div class="flip-entry-thumb"><img src="https://lh3.googleusercontent.com/drive-storage/x=s190" alt="Video"/></div></div></div><div class="flip-entry-list-icon"><img src="https://drive-thirdparty.googleusercontent.com/16/type/${type}" alt=""/></div><div class="flip-entry-title">${title}</div></a></div><div class="flip-entry-last-modified"><div>10:31 pm</div></div></div>`;

describe("parseFolderListing", () => {
  it("reads id, name and type of each file, in order", () => {
    const html = `<div class="flip-entries">${entry("1YRY-dB_l", "Copy of 20240216_183848.mp4", "video/mp4")}${entry("1AFo", "Hamlet &amp; me - English.mov", "video/quicktime")}${entry("9doc", "Notes", "application/pdf")}</div>`;
    expect(parseFolderListing(html)).toEqual([
      { id: "1YRY-dB_l", name: "Copy of 20240216_183848.mp4", mimeType: "video/mp4" },
      { id: "1AFo", name: "Hamlet & me - English.mov", mimeType: "video/quicktime" },
      { id: "9doc", name: "Notes", mimeType: "application/pdf" },
    ]);
  });

  it("returns nothing for a page without entries", () => {
    expect(parseFolderListing("<html><body>Sign in</body></html>")).toEqual([]);
  });
});

describe("titles", () => {
  it("strips copy prefixes and extensions", () => {
    expect(baseName("Copy of Copy of IMG_8528.mov")).toBe("IMG_8528");
  });

  it("reads the recording month from camera names", () => {
    expect(dateFromName("20240216_183848")).toBe("Feb 2024");
    expect(dateFromName("VID_20231105_101010")).toBe("Nov 2023");
    expect(dateFromName("IMG_8528")).toBe("");
  });

  it("numbers camera names and splits real titles into title and subtitle", () => {
    const e = (name: string) => ({ id: name, name, mimeType: "video/mp4" });
    expect(titlesFor([e("Copy of 20240216_183848.mp4"), e("Copy of IMG_8528.mov"), e("Hamlet monologue - English - 2 min.mp4")])).toEqual([
      { title: "Audition 1", subtitle: "Feb 2024" },
      { title: "Audition 2", subtitle: "" },
      { title: "Hamlet monologue", subtitle: "English · 2 min" },
    ]);
  });
});

describe("jpegSize", () => {
  it("reads width and height from the SOF marker", () => {
    // SOI, an APP0 segment (length 4), then SOF0 with height 800 and width 450.
    const bytes = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x04, 0x00, 0x00, 0xff, 0xc0, 0x00, 0x11, 0x08, 0x03, 0x20, 0x01, 0xc2, 0x03, 0, 0, 0, 0]);
    expect(jpegSize(bytes)).toEqual({ width: 450, height: 800 });
  });

  it("returns null for other data", () => {
    expect(jpegSize(new Uint8Array([0x89, 0x50, 0x4e, 0x47]))).toBeNull();
  });
});
