import { parseCsv, showsFromCsv, todayInIndia } from "@/lib/shows";

const HEADER = "Show,Type,Date (YYYY-MM-DD),Time,Venue,City,Booking link,Show on site (Y/N)";

describe("parseCsv", () => {
  it("handles quoted fields, escaped quotes and CRLF", () => {
    expect(parseCsv('a,"b, c","say ""hi"""\r\n1,2,3\r\n')).toEqual([
      ["a", "b, c", 'say "hi"'],
      ["1", "2", "3"],
    ]);
  });

  it("drops empty rows", () => {
    expect(parseCsv("a,b\n,\n\n1,2")).toEqual([
      ["a", "b"],
      ["1", "2"],
    ]);
  });
});

describe("showsFromCsv", () => {
  const csv = [
    HEADER,
    "Later show,Stand-up,2026-12-20,8 PM,Venue B,Pune,https://in.bookmyshow.com/b,Y",
    "Sawal Jawab,Play,2026-12-03,7.00PM,NCPA,Mumbai,https://in.bookmyshow.com/plays/sawal-jawab/ET00509207,Y",
    "Past show,Play,2026-11-01,,,,https://in.bookmyshow.com/past,Y",
    "Hidden show,Play,2026-12-05,,,,https://in.bookmyshow.com/hidden,N",
    "Bad link,Play,2026-12-06,,,,javascript:alert(1),Y",
    "Bad date,Play,3rd Dec,,,,https://in.bookmyshow.com/x,Y",
    "Blank visibility,Play,2026-12-07,,,,https://in.bookmyshow.com/blank,",
  ].join("\n");

  it("keeps upcoming, visible shows with https links, soonest first", () => {
    const shows = showsFromCsv(csv, "2026-11-30");
    expect(shows.map((s) => s.title)).toEqual(["Sawal Jawab", "Blank visibility", "Later show"]);
    expect(shows[0]).toEqual({
      title: "Sawal Jawab",
      type: "Play",
      date: "2026-12-03",
      time: "7.00PM",
      venue: "NCPA",
      city: "Mumbai",
      url: "https://in.bookmyshow.com/plays/sawal-jawab/ET00509207",
    });
  });

  it("keeps a show on its own day and drops it the day after", () => {
    expect(showsFromCsv(csv, "2026-12-03").map((s) => s.title)).toContain("Sawal Jawab");
    expect(showsFromCsv(csv, "2026-12-04").map((s) => s.title)).not.toContain("Sawal Jawab");
  });

  it("finds columns by header text, in any order", () => {
    const reordered = "Booking link,Date (YYYY-MM-DD),Show\nhttps://in.bookmyshow.com/a,2026-12-10,Moved";
    expect(showsFromCsv(reordered, "2026-12-01")).toEqual([
      { title: "Moved", type: "", date: "2026-12-10", time: "", venue: "", city: "", url: "https://in.bookmyshow.com/a" },
    ]);
  });

  it("returns nothing for an empty sheet", () => {
    expect(showsFromCsv("", "2026-12-01")).toEqual([]);
    expect(showsFromCsv(HEADER, "2026-12-01")).toEqual([]);
  });
});

describe("todayInIndia", () => {
  it("uses India time, not UTC", () => {
    // 20:00 UTC on 2 Dec is already 01:30 on 3 Dec in India.
    expect(todayInIndia(new Date("2026-12-02T20:00:00Z"))).toBe("2026-12-03");
  });
});
