import puppeteer from "puppeteer";

/**
 * HTML 문자열을 Puppeteer 를 이용해 A4 PDF Buffer 로 변환한다.
 * 반드시 서버(API Route / Server Action)에서만 호출할 것.
 */
export async function htmlToPDF(html: string): Promise<Buffer> {
  const browser = await puppeteer.launch({
    headless: true,
    args: [
      "--no-sandbox",
      "--disable-setuid-sandbox",
      "--disable-gpu",
      "--disable-dev-shm-usage",
    ],
  });

  try {
    const page = await browser.newPage();

    // HTML 렌더링 대기 (외부 네트워크 요청 없음 → load 로 충분)
    await page.setContent(html, { waitUntil: "load" });

    const pdfBuffer = await page.pdf({
      format: "A4",
      printBackground: true,
      preferCSSPageSize: true,
      // CSS 의 .page 패딩으로 여백 관리 — 여기서는 0 으로 설정
      margin: { top: 0, right: 0, bottom: 0, left: 0 },
    });

    return Buffer.from(pdfBuffer);
  } finally {
    await browser.close();
  }
}
