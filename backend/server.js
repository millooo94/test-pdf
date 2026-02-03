import express from "express";
import puppeteer from "puppeteer";
import cors from "cors";

const app = express();
app.use(cors());
app.use(express.json({ limit: "10mb" }));

app.post("/pdf", async (req, res) => {
  console.log("HTML RICEVUTO (primi 300 char):");
  console.log(req.body.html.slice(0, 300));

  const browser = await puppeteer.launch({
    headless: "new",
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  const page = await browser.newPage();

  await page.setContent(req.body.html, {
    waitUntil: "load",
  });

  const pdf = await page.pdf({
    format: "A4",
    printBackground: true,

    displayHeaderFooter: true,

    headerTemplate: `<div></div>`,

    footerTemplate: `
  <div style="
    font-size:9px;
    width:100%;
    text-align:right;
    padding-right:6mm;
    color:#666;
  ">
    Pagina <span class="pageNumber"></span> di <span class="totalPages"></span>
  </div>
`,

    margin: {
      top: "20mm",
      bottom: "25mm",
      left: "20mm",
      right: "20mm",
    },
  });

  await browser.close();

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", 'attachment; filename="referto.pdf"');

  res.send(pdf);
});

app.listen(3000, () => {
  console.log("PDF server locale attivo su http://localhost:3000");
});
