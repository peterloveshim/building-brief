import { XMLParser } from "fast-xml-parser";

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@_",
  parseTagValue: true,
  trimValues: true,
});

// XML 문자열을 파싱하여 객체로 반환 (실패 시 throw)
export function parseXml<T>(xml: string): T {
  return parser.parse(xml) as T;
}

// XML 문자열을 안전하게 파싱 (실패 시 null 반환, throw 없음)
export function safeParseXml<T>(xml: string): T | null {
  try {
    return parseXml<T>(xml);
  } catch {
    return null;
  }
}
