import { defineHandler } from "nitro";
import { send } from "h3";
import { getPdfStream } from "../../utils/marksheet-utils";

export default defineHandler(async (event) => {
  const marksheetId = getRouterParam(event, "id") as string;

  // Set headers for PDF download
  event.node.res.setHeader("Content-Type", "application/pdf");
  event.node.res.setHeader(
    "Content-Disposition",
    `attachment; filename="marksheet-${marksheetId}.pdf"`
  );

  // Stream the PDF file
  const stream = getPdfStream(marksheetId);
  return new Promise((resolve, reject) => {
    stream.pipe(event.node.res);
    stream.on("end", () => {
      event.node.res.end();
      resolve("PDF sent");
    });
    stream.on("error", (err) => {
      reject(err);
    });
  });
});