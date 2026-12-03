/* AI PDF Guru — "Guides": how-to articles that target common PDF searches and link to the matching tools. */
window.Guides = (() => {
  const UPDATED = '2026-11-21';

  const LIST = [
    {
      slug: 'how-ai-pdf-guru-works',
      nav: 'How it works (privacy)',
      title: 'How AI PDF Guru Keeps Your Files Private',
      meta: 'AI PDF Guru edits and converts PDFs inside your browser. Learn what runs on your device, what is downloaded, what is stored, and how to check it yourself.',
      lead: 'Most online PDF tools upload your document to their servers. AI PDF Guru works differently: the processing happens in your own browser, on your device. Here is exactly how it works.',
      tools: ['edit-pdf', 'pdf-to-word', 'compress-pdf'],
      sections: [
        ['Your files are processed on your device', `<p>When you choose a file, your browser reads it from your computer or phone. The code that edits, merges, compresses or converts it then runs <b>inside the browser tab</b>, using open-source libraries such as pdf.js, pdf-lib and MuPDF (compiled to WebAssembly). The result is created in the same tab and saved with your browser's normal download.</p>
<p>Your document is never sent to our servers, so we cannot see it, keep it or share it.</p>`],
        ['What is downloaded from the internet', `<p>To work, the page needs its own code and a few components:</p>
<ul>
<li>the website files (pages, styles and scripts) from aipdfguru.com;</li>
<li>open-source PDF and conversion libraries from public content-delivery networks (cdnjs and jsDelivr), loaded only when you choose a file;</li>
<li>nothing else: the interface font is served by aipdfguru.com itself.</li>
</ul>
<p>These requests download code to your device. None of them contains your file.</p>`],
        ['What is stored on your device', `<ul>
<li><b>Your cookie choice</b> is remembered in your browser's local storage, so the notice is not shown again.</li>
<li><b>When you open a file in the editor</b> from a tool page, the file is handed over through your browser's own storage (IndexedDB) and deleted as soon as the editor has opened it.</li>
<li><b>For faster visits</b>, a service worker keeps a copy of the website's pages and scripts — never your documents.</li>
</ul>
<p>You can remove all of this at any time by clearing the site data in your browser settings.</p>`],
        ['No account, no upload', `<p>There is nothing to sign up for. You do not give us an e-mail address to use the tools, and the site does not use advertising cookies. The tools are free, without watermarks and without file limits.</p>`],
        ['Check it yourself', `<ol>
<li>Open a tool, then open your browser's developer tools (F12) and go to the <b>Network</b> tab.</li>
<li>Choose a file and run the tool.</li>
<li>Look at the requests: you will see the website code and libraries being downloaded, but no request sending your document.</li>
</ol>
<p>The complete source code is also public, under the AGPL licence: you can <a href="/legal/terms/#source">download it</a> and read exactly what the tools do.</p>`],
        ['Limits of working in the browser', `<p>Because the work is done by your device, very large files depend on its memory and speed. A recent computer handles documents of hundreds of pages; an older phone may be slower. Scanned pages are images, so their text cannot be edited or converted until text recognition (OCR) is added.</p>`],
      ],
    },
    {
      slug: 'how-to-edit-text-in-pdf',
      nav: 'Edit text in a PDF',
      title: 'How to Edit Text in a PDF for Free (Without Acrobat)',
      meta: 'Change words, dates, names and prices in a PDF online for free, without Adobe Acrobat. Step-by-step guide with tips for fonts, scans and Arabic text.',
      lead: 'You received a PDF with a wrong date, a misspelled name or an old price. Here is how to fix the text directly in the file, for free, without installing Adobe Acrobat.',
      tools: ['edit-pdf', 'annotate-pdf', 'pdf-to-word'],
      sections: [
        ['Why PDFs are hard to edit', `<p>A PDF is designed to look the same everywhere. Instead of paragraphs, it stores small pieces of text placed at exact positions on the page, each with its own font. That is why you can't simply click and type in most PDF readers, and why copying text out of a PDF often breaks the lines.</p>
<p>A real PDF editor has to find the piece of text you clicked, work out its font, size and colour, remove the old characters from the file and write the new ones in the same place. AI PDF Guru does all of this in your browser.</p>`],
        ['Edit the text of a PDF in 4 steps', `<ol>
<li><b>Open the editor.</b> Go to <a href="/edit-pdf/">Edit PDF</a> and drop your file in the box, or click <b>Choose file</b>.</li>
<li><b>Choose “Edit text”.</b> In the toolbar, select the <b>Edit text</b> tool. Lines of text that can be edited are outlined when you move the mouse over them.</li>
<li><b>Click the line and type.</b> Change only what you need: a date, a name, an amount. The words you don't touch keep their original font, so the result blends in.</li>
<li><b>Download.</b> Click <b>Download</b>. The old words are removed from the file and replaced with yours, so searching or copying the PDF shows only the new text.</li>
</ol>`],
        ['Tips for a clean result', `<ul>
<li><b>Edit small pieces.</b> Changing a word or a number gives the most natural result, because the rest of the line stays exactly as it was.</li>
<li><b>Check the font.</b> If the PDF uses a rare font that is not embedded, the editor uses the closest standard font. For long rewrites, convert the PDF to Word instead.</li>
<li><b>Arabic and other languages</b> are supported when you add new text boxes.</li>
<li><b>Keep a copy</b> of the original file, especially for official documents.</li>
</ul>`],
        ['What about scanned PDFs?', `<p>A scanned page is a photo of paper: there is no real text inside, only pixels. It can't be edited like text. You can still use the <b>White-out</b> tool to cover a part of the page and type new text on top, or <a href="/annotate-pdf/">annotate the PDF</a> with highlights and comments.</p>`],
        ['When to convert to Word instead', `<p>If you need to rewrite whole paragraphs or change the layout, it is easier to <a href="/pdf-to-word/">convert the PDF to Word</a>, edit it in Word or Google Docs, and then <a href="/word-to-pdf/">convert it back to PDF</a>. For quick fixes — a date, a name, a typo — editing the PDF directly is faster and keeps the original look.</p>`],
        ['Is it safe?', `<p>Yes. AI PDF Guru opens and changes your file inside your web browser. The document is never uploaded to a server, which matters for contracts, payslips, bank statements and ID documents.</p>`],
      ],
    },
    {
      slug: 'how-to-convert-pdf-to-word',
      nav: 'PDF to Word tips',
      title: 'How to Convert PDF to Word Without Losing Formatting',
      meta: 'Convert a PDF to an editable Word document (.docx) for free and keep paragraphs, bold text, tables and layout. Tips for scanned PDFs and complex pages.',
      lead: 'Turning a PDF into a Word document lets you rewrite it freely. Here is how to do it for free, and how to keep as much of the original formatting as possible.',
      tools: ['pdf-to-word', 'word-to-pdf', 'edit-pdf'],
      sections: [
        ['Convert PDF to Word in 3 steps', `<ol>
<li>Open <a href="/pdf-to-word/">PDF to Word</a> and drop your PDF in the box.</li>
<li>Choose the mode: <b>Editable text</b> (recommended) rebuilds paragraphs, headings and tables; <b>Exact look</b> places each page in Word as a picture.</li>
<li>Click the red button and download your .docx file. It opens in Microsoft Word, Google Docs, LibreOffice and Pages.</li>
</ol>`],
        ['Editable or exact look: which one?', `<p><b>Editable text</b> is the right choice for letters, reports, CVs and contracts: you get real paragraphs you can type in, with bold, italic, font sizes and tables kept. Very designed pages — brochures, posters, magazines — may move slightly, because Word lays text out differently from PDF.</p>
<p><b>Exact look</b> keeps the page pixel-perfect, but the text is part of an image and can't be edited. Use it when you only need to add notes around the page in Word.</p>`],
        ['Why the formatting sometimes changes', `<p>A PDF records where every word sits on the page; a Word document records paragraphs and lets Word decide where lines break. The converter has to guess which pieces belong to the same paragraph, which lines form a table and which text is a heading. Simple documents convert very well. Multi-column layouts, text over images and unusual fonts are the hardest cases.</p>
<ul>
<li>Fonts that are not installed on your computer are replaced by similar fonts in Word.</li>
<li>Charts and drawings may be simplified.</li>
<li>Headers and footers become normal text at the top and bottom of each page.</li>
</ul>`],
        ['Scanned PDFs', `<p>If your PDF is a scan, it contains pictures of text, not text. The converter adds those pages to the Word file as images. Text recognition (OCR) is not available yet on AI PDF Guru.</p>`],
        ['Only need a small change?', `<p>You don't always need Word. To change a date, a name or a price, <a href="/edit-pdf/">edit the PDF directly</a>: only the words you change are rewritten and the layout stays exactly the same. When you have finished in Word, <a href="/word-to-pdf/">convert the document back to PDF</a> to share it.</p>`],
        ['Privacy', `<p>The conversion happens in your browser. Your PDF is never uploaded, so it is safe for confidential documents.</p>`],
      ],
    },
    {
      slug: 'how-to-reduce-pdf-file-size',
      nav: 'Reduce PDF size',
      title: 'How to Reduce PDF File Size for Email and Uploads',
      meta: 'Your PDF is too big to email or upload? Learn how to compress a PDF for free, which compression level to choose, and why some PDFs are so large.',
      lead: 'Email services often refuse attachments over 20–25 MB, and many upload forms stop at 2, 5 or 10 MB. Here is how to make a PDF smaller without making it unreadable.',
      tools: ['compress-pdf', 'split-pdf', 'delete-pdf-pages'],
      sections: [
        ['Compress a PDF in 3 steps', `<ol>
<li>Open <a href="/compress-pdf/">Compress PDF</a> and drop your file.</li>
<li>Pick a compression level (see below).</li>
<li>Click the red button. You see the size before and after, then download the smaller file.</li>
</ol>`],
        ['Which compression level should I choose?', `<ul>
<li><b>Basic</b> cleans up the file structure without touching the content. Text stays selectable and quality is identical. Gains are usually modest.</li>
<li><b>Recommended</b> redraws each page as an optimised image at 150 dpi. Files become much smaller and stay comfortable to read and print. Text is no longer selectable.</li>
<li><b>Strong</b> uses 96 dpi for the smallest possible file. Good for very large scans that must pass a strict upload limit; fine print may look soft.</li>
</ul>
<p>Start with <b>Recommended</b>. If the file is still too big, try <b>Strong</b>. If you need to keep text selectable, use <b>Basic</b>.</p>`],
        ['Why is my PDF so big?', `<ul>
<li><b>Scans and photos</b> taken with a phone or a scanner at high resolution are the most common cause.</li>
<li><b>Embedded fonts</b> add weight, especially when many fonts are used.</li>
<li><b>Exported presentations</b> often contain full-size pictures that are displayed small.</li>
<li><b>Edited files</b> can keep old versions of content inside them.</li>
</ul>`],
        ['Other ways to get under the limit', `<p>If compression is not enough, remove what you don't need. <a href="/delete-pdf-pages/">Delete pages</a> such as blank pages or annexes, or <a href="/split-pdf/">split the PDF</a> into several smaller files and send them separately.</p>`],
        ['Is it private?', `<p>Yes. Compression runs on your own device, in your browser. Your file is not uploaded, which is important for documents such as passports, payslips and tax forms that portals often ask for.</p>`],
      ],
    },
    {
      slug: 'how-to-sign-a-pdf',
      nav: 'Sign a PDF',
      title: 'How to Sign a PDF Online for Free (Phone or Computer)',
      meta: 'Sign a PDF online for free: draw or type your signature, place it on the document and download. Works on phone and computer, no account needed.',
      lead: 'Printing a contract, signing it with a pen and scanning it again takes time. You can add your signature to a PDF in under a minute, from your computer or your phone.',
      tools: ['sign-pdf', 'edit-pdf', 'merge-pdf'],
      sections: [
        ['Sign a PDF in 4 steps', `<ol>
<li>Open <a href="/sign-pdf/">Sign PDF</a> and drop the document.</li>
<li>Create your signature: <b>Draw</b> it with the mouse, a touchpad or your finger, or <b>Type</b> your name and pick a handwritten style. Choose the ink colour.</li>
<li>Click on the page where the signature should go. Move and resize it until it fits the line.</li>
<li>Add the date or your initials with a text box if needed, then click <b>Download</b>.</li>
</ol>`],
        ['Signing on a phone', `<p>The tool works in mobile browsers. Drawing with your finger on a phone screen usually gives a more natural signature than a mouse. Turn the phone sideways for a wider signing area.</p>`],
        ['Is an online signature legally valid?', `<p>What you add here is a <b>simple electronic signature</b>: an image of your signature on the document. Many countries accept it for everyday agreements such as quotes, delivery notes, rental forms and internal approvals.</p>
<p>Some documents require an <b>advanced or qualified electronic signature</b>, which uses a certificate to prove who signed and that the file was not changed afterwards. This is often the case for notarial deeds, some employment and real-estate contracts, and public procurement. When in doubt, ask the person who sent you the document.</p>`],
        ['Signing several documents', `<p>If you need to sign several PDFs that go together, <a href="/merge-pdf/">merge them into one file</a> first, then sign each page that needs it. You can also use <a href="/edit-pdf/">Edit PDF</a> to fill in names and dates before signing.</p>`],
        ['Privacy', `<p>Your signature and your document stay on your device. Nothing is uploaded or stored on a server.</p>`],
      ],
    },
    {
      slug: 'how-to-merge-pdf-files',
      nav: 'Merge PDF files',
      title: 'How to Merge PDF Files into One Document',
      meta: 'Combine several PDF files into one document for free, in the order you choose. Learn how to reorder, remove and rotate pages before sharing.',
      lead: 'Applications, invoices, scanned pages and report chapters are easier to share as one PDF. Here is how to combine them for free, in the right order.',
      tools: ['merge-pdf', 'organize-pdf', 'split-pdf'],
      sections: [
        ['Merge PDFs in 3 steps', `<ol>
<li>Open <a href="/merge-pdf/">Merge PDF</a> and select all the files at once, or drop them in the box.</li>
<li>Use the arrows to put the files in order. They are merged from top to bottom.</li>
<li>Click the red button and download <b>merged.pdf</b>.</li>
</ol>`],
        ['Is quality lost when merging?', `<p>No. The pages are copied from the original files into the new one; they are not printed again. Text stays selectable, images keep their resolution, and links keep working.</p>`],
        ['Reorder, rotate or remove pages afterwards', `<p>Once the files are combined, open the result in <a href="/organize-pdf/">Organize PDF</a> to drag pages into a new order, rotate scans that are upside down, duplicate a page or delete pages you don't need.</p>`],
        ['Combining images and PDFs', `<p>If some of your documents are photos (JPG or PNG), first <a href="/jpg-to-pdf/">convert the images to PDF</a>, then merge everything together.</p>`],
        ['The opposite: splitting a PDF', `<p>Need only part of a long document? <a href="/split-pdf/">Split the PDF</a> into single pages or page ranges, or <a href="/extract-pdf-pages/">extract the pages</a> you need into a new file.</p>`],
      ],
    },
    {
      slug: 'how-to-convert-pdf-to-jpg',
      nav: 'PDF to JPG & back',
      title: 'How to Convert PDF to JPG (and JPG Back to PDF)',
      meta: 'Turn PDF pages into JPG or PNG images for free, or combine photos into one PDF. Learn which format to choose for documents, photos and social media.',
      lead: 'Images are easier to post on social media, insert into slides or send on messaging apps. Here is how to turn a PDF into pictures — and how to do the opposite.',
      tools: ['pdf-to-jpg', 'pdf-to-png', 'jpg-to-pdf'],
      sections: [
        ['PDF to JPG in 3 steps', `<ol>
<li>Open <a href="/pdf-to-jpg/">PDF to JPG</a> and drop your PDF.</li>
<li>Check the preview of the pages.</li>
<li>Click the red button. Each page becomes one JPG image, and all the images are downloaded together in a ZIP file.</li>
</ol>`],
        ['JPG or PNG?', `<ul>
<li><b>JPG</b> makes smaller files and is perfect for pages with photos, or to share on WhatsApp, Instagram and Facebook.</li>
<li><b>PNG</b> is lossless: text, lines and diagrams stay perfectly sharp. Choose <a href="/pdf-to-png/">PDF to PNG</a> for documents with small text or for printing.</li>
</ul>`],
        ['Turning photos into a PDF', `<p>To send photos of documents, receipts or an ID card as one file, open <a href="/jpg-to-pdf/">JPG to PDF</a>, add the images, put them in order and create the PDF. PNG, WebP and GIF images work too with <a href="/png-to-pdf/">PNG to PDF</a>.</p>
<p>Tip: photograph documents on a dark, flat surface, in daylight, and hold the phone straight above the page for the most readable result.</p>`],
        ['Keeping the files small', `<p>If the PDF you created from photos is too large to upload, run it through <a href="/compress-pdf/">Compress PDF</a>.</p>`],
        ['Privacy', `<p>The conversion is done on your device. Your files are not uploaded.</p>`],
      ],
    },
    {
      slug: 'how-to-convert-pdf-to-excel',
      date: '2026-12-02',
      nav: 'PDF to Excel (bank statements)',
      title: 'How to Convert PDF to Excel and Keep the Tables',
      meta: 'Turn a PDF table or bank statement into an Excel spreadsheet for free, with each value in its own cell. Steps, tips for multi-page statements, and what to do with scans.',
      lead: 'Short answer: open PDF to Excel, drop your PDF, choose “Everything in one sheet” for statements that run over several pages, and download the .xlsx file. Each value lands in its own cell, ready for sums and filters. Here are the details.',
      tools: ['pdf-to-excel', 'pdf-to-word', 'excel-to-pdf'],
      sections: [
        ['Why copy and paste does not work', `<p>When you copy a table out of a PDF and paste it into Excel, everything usually ends up in a single column, or whole lines land in one cell. That happens because a PDF does not store a table. It stores small pieces of text placed at exact positions on the page, and the lines of the table are only drawings.</p>
<p>A converter has to look at where each piece of text sits, work out the columns and rows, and rebuild a real spreadsheet from that. <a href="/pdf-to-excel/">PDF to Excel</a> does this in your browser and recognises numbers as real values, so you can add them up straight away.</p>`],
        ['Convert a PDF to Excel in 4 steps', `<ol>
<li><b>Open the tool.</b> Go to <a href="/pdf-to-excel/">PDF to Excel</a> and drop your PDF in the box, or choose it from your computer or phone.</li>
<li><b>Choose the layout.</b> <b>One sheet per page</b> keeps the pages apart. <b>Everything in one sheet</b> puts all the rows one after the other, which is easier to sort and filter.</li>
<li><b>Convert.</b> Start the conversion. It takes a few seconds for most documents.</li>
<li><b>Download and open.</b> You get an .xlsx file that opens in Excel, Google Sheets, Apple Numbers and LibreOffice Calc.</li>
</ol>`],
        ['Bank statements: the most common case', `<p>Most people convert PDFs to Excel to sort and total their expenses. A few tips make it much quicker:</p>
<ul>
<li><b>Use “Everything in one sheet”.</b> A statement of six pages becomes one long list you can filter by date, amount or description.</li>
<li><b>Check the totals.</b> Add the debit and credit columns with <code>=SUM()</code> and compare them with the totals printed on the statement. If they match, nothing was lost.</li>
<li><b>Remove the repeated headers.</b> Each page of a statement often repeats the column titles. Sort by the date column and they all gather at the top or bottom, ready to delete.</li>
<li><b>Keep it private.</b> A bank statement contains your account number, balance and spending. Here the file is converted on your own device and never uploaded.</li>
</ul>`],
        ['Invoices, price lists and reports', `<p>The same steps work for an invoice with many lines, a supplier price list, or the tables of an annual report. For a document where only one page holds the table, first keep that page with <a href="/extract-pdf-pages/">Extract Pages</a>, then convert the smaller file: the spreadsheet will be cleaner.</p>`],
        ['When the result needs a quick fix', `<ul>
<li><b>Merged cells</b> (a title spread over several columns) can push a value one column to the right. Move it back by hand.</li>
<li><b>Tables without lines</b>, where columns are only separated by spaces, are harder to read. Check the column borders after conversion.</li>
<li><b>Dates</b> may stay as text if their format is unusual. Use Excel's <b>Text to Columns</b> or <b>DATEVALUE</b> to turn them into real dates.</li>
</ul>`],
        ['What about scanned PDFs?', `<p>Try to select a word in the PDF with your mouse. If you can't, the page is a picture (a scan or a photo) and there is no text to put in cells. Text recognition (OCR) is not available in the tool yet. Ask the sender for the original digital PDF: banks usually let you download statements as digital PDFs from online banking.</p>`],
        ['Excel or Word?', `<p>Choose Excel when you need the numbers: totals, sorting, charts. Choose <a href="/pdf-to-word/">PDF to Word</a> when the document is mostly text with a few tables. To send your finished spreadsheet as a document that looks the same everywhere, use <a href="/excel-to-pdf/">Excel to PDF</a>.</p>`],
        ['Frequently asked questions', `<p><b>Is it free?</b> Yes, with no sign-up, no watermark and no page limit.</p>
<p><b>Does it work with Google Sheets?</b> Yes. Upload the .xlsx file to Google Drive and open it with Google Sheets.</p>
<p><b>Can I convert on my phone?</b> Yes. Open the page in your mobile browser, choose the PDF from your files and download the spreadsheet.</p>
<p><b>Are my numbers changed?</b> No. The values are read from the text of the PDF exactly as they are written.</p>`],
      ],
    },
    {
      slug: 'how-to-delete-pages-from-pdf',
      date: '2026-12-02',
      nav: 'Delete pages from a PDF',
      title: 'How to Delete Pages from a PDF (on PC or Phone)',
      meta: 'Remove blank, extra or private pages from a PDF for free, on Windows, Mac, Android or iPhone. Step-by-step guide, without installing anything and without upload.',
      lead: 'Short answer: open Delete Pages, drop your PDF, click the pages you want to remove (they turn red) and download the new file. The other pages stay exactly as they were. It works the same on a computer and on a phone.',
      tools: ['delete-pdf-pages', 'extract-pdf-pages', 'organize-pdf'],
      sections: [
        ['Delete pages in 4 steps', `<ol>
<li><b>Open the tool.</b> Go to <a href="/delete-pdf-pages/">Delete Pages</a> and drop your PDF, or choose it from your files.</li>
<li><b>Click the pages to remove.</b> Every page is shown as a thumbnail. The pages you click are marked in red. Click again to keep a page after all.</li>
<li><b>Delete.</b> The button shows how many pages will go, for example <b>Delete 3 pages</b>. Click it.</li>
<li><b>Download.</b> The new PDF is saved with “-edited” at the end of its name. Your original file is not changed.</li>
</ol>`],
        ['On an iPhone or Android phone', `<p>You don't need an app. Open <a href="/delete-pdf-pages/">Delete Pages</a> in Safari or Chrome, tap the box, and pick the PDF from <b>Files</b>, <b>Downloads</b> or Google Drive. Tap the pages to remove, then download the new PDF. On iPhone it goes to the Files app; on Android it goes to Downloads.</p>
<p>If your PDF arrived as an attachment in Mail, Gmail or WhatsApp, save it to your files first, then choose it on the page.</p>`],
        ['Is the page really gone?', `<p>Yes. The tool does not hide pages: it builds a new PDF that contains only the pages you keep. That is why deleting a page is the safe way to remove personal details before you share a document. Covering them with a black box in a viewer is not always enough, because the text can stay underneath.</p>`],
        ['Delete, extract or organise?', `<ul>
<li><b>Delete Pages</b>: you want almost all the document and only a few pages must go.</li>
<li><a href="/extract-pdf-pages/">Extract Pages</a>: you only need a few pages out of a long file. Click those pages instead, and you are done faster.</li>
<li><a href="/organize-pdf/">Organize PDF</a>: you also want to change the order or rotate pages at the same time.</li>
<li><a href="/split-pdf/">Split PDF</a>: you want to cut the whole document into several files.</li>
</ul>`],
        ['Common reasons to delete pages', `<ul>
<li>Blank pages created by a scanner or a double-sided scan.</li>
<li>Terms and conditions or advertising pages at the end of an invoice.</li>
<li>Pages with your bank details or ID number before you send a document to someone who doesn't need them.</li>
<li>Old appendices, so a report is short enough to send by email.</li>
</ul>`],
        ['Tips', `<ul>
<li>Check the red pages one last time before you download, especially in long documents.</li>
<li>Deleting pages also makes the file smaller. If it is still too large, run it through <a href="/compress-pdf/">Compress PDF</a>.</li>
<li>To remove only part of a page, such as a margin, use <a href="/crop-pdf/">Crop PDF</a>.</li>
</ul>`],
        ['Frequently asked questions', `<p><b>Is it free?</b> Yes, without sign-up or watermark.</p>
<p><b>Will the quality change?</b> No. The pages you keep are copied as they are, with the same text, images and links.</p>
<p><b>Can I undo it?</b> Your original file is never changed, so you can always start again from it.</p>
<p><b>Is my file uploaded?</b> No. The PDF is opened and changed by your browser, on your device.</p>`],
      ],
    },
    {
      slug: 'how-to-extract-pages-from-pdf',
      date: '2026-12-02',
      nav: 'Extract pages from a PDF',
      title: 'How to Extract Pages from a PDF and Save Them Separately',
      meta: 'Save one page or a few pages of a PDF as a new file, or each page as its own PDF. Free, in your browser, without losing quality and without uploading the document.',
      lead: 'Short answer: open Extract Pages, drop your PDF, click the pages you need and download them as one new PDF. Tick “Save each page as a separate file” if every page must become its own PDF. The original file stays unchanged.',
      tools: ['extract-pdf-pages', 'split-pdf', 'delete-pdf-pages'],
      sections: [
        ['Extract pages in 4 steps', `<ol>
<li><b>Open the tool.</b> Go to <a href="/extract-pdf-pages/">Extract Pages</a> and drop your PDF in the box.</li>
<li><b>Click the pages you want.</b> They are highlighted. The button shows how many you picked, for example <b>Extract 2 pages</b>.</li>
<li><b>Choose one file or several.</b> By default the pages are saved together in one PDF. Tick <b>Save each page as a separate file</b> to get one PDF per page, downloaded in a ZIP archive.</li>
<li><b>Download.</b> The new file ends with “-extracted”. Your original PDF is not touched.</li>
</ol>`],
        ['Examples', `<ul>
<li><b>Send only the signed page</b> of a contract to the other party.</li>
<li><b>Pull one invoice</b> out of a monthly statement that contains many.</li>
<li><b>Keep one chapter</b> of a course or an e-book to revise on your phone.</li>
<li><b>Hand out pages</b> to different people: tick “separate files” and send each person their page.</li>
</ul>`],
        ['Why not “Print to PDF”?', `<p>Printing selected pages to a new PDF works, but it prints the pages again: links can stop working, text can become harder to search, and the file may grow. Extracting copies the original pages exactly, with the same text, images, fonts and links.</p>`],
        ['Extract, split or delete?', `<ul>
<li><b>Extract Pages</b> keeps the pages you click.</li>
<li><a href="/delete-pdf-pages/">Delete Pages</a> does the opposite: it removes the pages you click and keeps the rest.</li>
<li><a href="/split-pdf/">Split PDF</a> cuts the whole file into parts by page ranges, for example 1–5, 6–10 and 11 to the end.</li>
</ul>`],
        ['On a phone', `<p>Open <a href="/extract-pdf-pages/">Extract Pages</a> in your mobile browser, choose the PDF from your files, tap the pages and download. On iPhone the file goes to the Files app, on Android to Downloads. If you choose separate files, the ZIP archive opens with one tap in both systems.</p>`],
        ['Frequently asked questions', `<p><b>Does the original PDF change?</b> No. A new file is created with the pages you selected.</p>
<p><b>Can I extract part of a page?</b> Not with this tool. To cut margins or keep one area, use <a href="/crop-pdf/">Crop PDF</a>.</p>
<p><b>Can I extract only the text?</b> Yes, with <a href="/pdf-to-text/">PDF to Text</a>.</p>
<p><b>Is it private?</b> Yes. The pages are copied by your browser; the PDF is never uploaded.</p>`],
      ],
    },
    {
      slug: 'how-to-convert-photos-to-pdf-on-phone',
      date: '2026-12-02',
      nav: 'Photos to PDF on a phone',
      title: 'How to Turn Photos into a PDF on Your Phone (Free, No App)',
      meta: 'Combine photos of documents, receipts or an ID card into one PDF on iPhone or Android, for free, without installing an app and without a watermark.',
      lead: 'Short answer: open JPG to PDF in your phone browser, tap the box, pick your photos, put them in order, keep A4 as the page size and download the PDF. No app, no account and no watermark.',
      tools: ['jpg-to-pdf', 'png-to-pdf', 'compress-pdf'],
      sections: [
        ['Step by step on iPhone or Android', `<ol>
<li><b>Open the page.</b> In Safari or Chrome, go to <a href="/jpg-to-pdf/">JPG to PDF</a>.</li>
<li><b>Pick your photos.</b> Tap the box and choose <b>Photo Library</b> (iPhone) or your gallery (Android). You can select several photos at once.</li>
<li><b>Put them in order.</b> Use the arrows to move a photo up or down. The first photo becomes page 1.</li>
<li><b>Choose the page size.</b> Keep <b>A4</b> (or <b>US Letter</b> in North America) for documents that may be printed. Choose <b>Same as image</b> for a photo album.</li>
<li><b>Download.</b> Create the PDF and save it. On iPhone it goes to the Files app, on Android to Downloads. Share it from there by email or messaging app.</li>
</ol>`],
        ['Take better photos of documents', `<ul>
<li><b>Light:</b> daylight near a window is better than the flash, which leaves a white spot.</li>
<li><b>Background:</b> put the page on a dark, flat table so its edges are clear.</li>
<li><b>Angle:</b> hold the phone straight above the page, not at a slant, so the text keeps its shape.</li>
<li><b>Sharpness:</b> tap the screen on the text to focus before you take the picture.</li>
<li><b>Fill the frame:</b> the page should take almost all the picture. Crop the photo in your gallery if needed.</li>
</ul>`],
        ['Screenshots and other images', `<p>Screenshots are usually PNG files. They work in JPG to PDF too, but <a href="/png-to-pdf/">PNG to PDF</a> with the page size <b>Same as image</b> keeps them sharp and uncut. WebP and GIF images are accepted as well.</p>`],
        ['If the PDF is too large to send', `<p>Modern phone cameras take photos of 3–8 MB each, so a PDF of ten photos can weigh 40 MB or more. Two ways to make it smaller:</p>
<ul>
<li>Run the finished PDF through <a href="/compress-pdf/">Compress PDF</a> with the <b>Recommended</b> level.</li>
<li>Or shrink the photos first with <a href="/compress-image/">Compress Image</a> (1280 px is plenty for documents), then make the PDF.</li>
</ul>`],
        ['Why not a scanner app?', `<p>Scanner apps can straighten and crop pages automatically, which is useful. But many add a watermark, ask for a subscription, or upload your photos to their cloud. For an ID card, a payslip or a medical form, a tool that works in the browser, on your phone, without upload, is often the better choice.</p>`],
        ['Frequently asked questions', `<p><b>Is there a limit on the number of photos?</b> No fixed limit. Many very large photos depend on the memory of your phone.</p>
<p><b>Can I make the text searchable?</b> Not yet: photos contain pixels, not text, and text recognition (OCR) is not available in the tool.</p>
<p><b>Are my photos uploaded?</b> No. The PDF is created by your phone's browser.</p>`],
      ],
    },
    {
      slug: 'how-to-compress-a-video',
      date: '2026-12-02',
      nav: 'Compress a video',
      title: 'How to Compress a Video for WhatsApp, Email or Upload',
      meta: 'Make an MP4, MOV or WebM video smaller for free, in your browser, without uploading it and without a watermark. Which resolution and quality to choose, with real sizes.',
      lead: 'Short answer: open Compress Video, drop the video, keep 720p and “Recommended”, and wait while it plays through once. A one-minute video comes out at around 19 MB, or about 8 MB with “Smallest”. Nothing is uploaded and no watermark is added.',
      tools: ['compress-video', 'compress-image', 'compress-pdf'],
      sections: [
        ['Compress a video in 4 steps', `<ol>
<li><b>Open the tool.</b> Go to <a href="/compress-video/">Compress Video</a> and drop your video, or choose it from your files or phone gallery.</li>
<li><b>Choose the quality.</b> <b>High</b> (about 5 Mbit/s) for big screens, <b>Recommended</b> (about 2.5 Mbit/s) for phones and laptops, <b>Smallest</b> (about 1 Mbit/s) for messages and email.</li>
<li><b>Choose the resolution.</b> 1080p, 720p or 480p, or keep the original. 720p is a good default.</li>
<li><b>Start and wait.</b> The video is re-encoded in real time, so a 2-minute video takes about 2 minutes. Keep the tab open and visible. The size before and after is shown at the end.</li>
</ol>`],
        ['How big will the video be?', `<p>The size depends mostly on the quality you pick and the length of the video. Sound adds about 1 MB per minute. Approximate results:</p>
<ul>
<li><b>High:</b> about 38 MB per minute.</li>
<li><b>Recommended:</b> about 19 MB per minute.</li>
<li><b>Smallest:</b> about 8 MB per minute.</li>
</ul>
<p>So for a Gmail attachment (25 MB), a 1-minute clip fits with Recommended, and about 3 minutes fit with Smallest. Phone videos filmed in 4K often use 40–60 MB per minute or more, so the saving is large.</p>`],
        ['Which settings for which use?', `<ul>
<li><b>WhatsApp, Messenger, Telegram:</b> 720p + Recommended. Sharp on phones, much lighter.</li>
<li><b>Email:</b> 480p or 720p + Smallest, and keep the clip short.</li>
<li><b>School platforms and forms with a size limit:</b> start with 720p + Recommended. If it is still too big, go down to Smallest, then 480p.</li>
<li><b>Watching on a TV or projector:</b> 1080p + High.</li>
</ul>`],
        ['Tips for long videos', `<ul>
<li>Plug in your laptop or phone: encoding uses the processor for the whole length of the video.</li>
<li>Keep the screen on and the tab in front until it finishes. A hidden tab can slow down or pause.</li>
<li>If the result is not smaller than the original, the video was already well compressed. Pick a lower quality or resolution.</li>
</ul>`],
        ['Which formats work?', `<p>The tool works with videos your browser can play. MP4 and WebM work everywhere. MOV files from an iPhone work in Safari and in most Chrome versions. The result is saved as MP4 when your browser supports it, otherwise as WebM.</p>`],
        ['Compress photos and documents too', `<p>For pictures, use <a href="/compress-image/">Compress Image</a>. For documents, use <a href="/compress-pdf/">Compress PDF</a> or <a href="/compress-office/">Compress Word &amp; PowerPoint</a>.</p>`],
        ['Frequently asked questions', `<p><b>Is there a watermark?</b> No, never.</p>
<p><b>Is my video uploaded?</b> No. It is re-encoded by your browser on your device, which matters for family and private videos.</p>
<p><b>Can I compress a video on my phone?</b> Yes, in a recent mobile browser. Keep the screen on until it is done.</p>
<p><b>Is there a maximum size?</b> No fixed limit, but a long video takes as long as its duration and needs enough memory on your device.</p>`],
      ],
    },
    {
      slug: 'how-to-compress-images',
      date: '2026-12-02',
      nav: 'Compress images (KB limits)',
      title: 'How to Compress an Image to 100 KB, 200 KB or 1 MB',
      meta: 'Reduce the size of JPG, PNG and WebP photos for online forms, email and websites. Which settings to choose for 100 KB, 200 KB or 1 MB limits — free and without upload.',
      lead: 'Short answer: open Compress Image, drop your photos, and pick the settings for your limit: “Smallest” and 800 px for about 100 KB, “Recommended” and 1280 px for about 200 KB, “Recommended” and 1920 px for under 1 MB. You can do many images at once.',
      tools: ['compress-image', 'jpg-to-pdf', 'compress-pdf'],
      sections: [
        ['Compress images in 4 steps', `<ol>
<li><b>Open the tool.</b> Go to <a href="/compress-image/">Compress Image</a> and drop one or several images (JPG, PNG, WebP).</li>
<li><b>Choose the quality.</b> <b>High</b> looks the same with a smaller file, <b>Recommended</b> is the best balance, <b>Smallest</b> is for web pages and messages.</li>
<li><b>Choose the maximum size.</b> 2560, 1920 (Full HD), 1280 or 800 pixels on the longest side, or keep the original size.</li>
<li><b>Download.</b> One image is saved directly; several images come in a ZIP. The size before and after is shown, so you can try again with other settings if needed.</li>
</ol>`],
        ['Settings for common size limits', `<p>Online forms for jobs, visas, universities and exams often ask for a photo or a scan under a certain size. These settings usually work for a typical phone photo:</p>
<ul>
<li><b>Under 100 KB:</b> Smallest + 800 px.</li>
<li><b>Under 200 KB:</b> Recommended + 1280 px, or Smallest + 1280 px for detailed photos.</li>
<li><b>Under 500 KB:</b> Recommended + 1920 px.</li>
<li><b>Under 1 MB:</b> High or Recommended + 1920 px.</li>
</ul>
<p>The exact result depends on the picture: a photo full of detail (grass, crowds) stays bigger than a plain document scan. If it is still above the limit, go one step lower in size.</p>`],
        ['JPG, WebP or PNG?', `<ul>
<li><b>JPG</b> opens everywhere: forms, email, every phone. The safe choice.</li>
<li><b>WebP</b> gives the smallest files for websites and keeps transparency.</li>
<li><b>Automatic</b> (the default) chooses JPG, or WebP when the image has transparent areas, such as a logo.</li>
</ul>`],
        ['Faster websites', `<p>Large images are the main reason pages load slowly. For a blog or a shop, 1920 px is enough for full-width pictures and 1280 px for pictures inside the text. Choose WebP to make them even lighter.</p>`],
        ['Bonus: your location is removed', `<p>Photos taken with a phone often contain hidden details: the place where they were taken, the date, the phone model. When the tool makes a new, smaller copy, this information is not kept, which is better for privacy when you post or send them.</p>`],
        ['Several photos for one form?', `<p>If a form asks for one file that contains several pictures (both sides of an ID card, for example), compress the photos, then combine them with <a href="/jpg-to-pdf/">JPG to PDF</a>. If the PDF is still too large, use <a href="/compress-pdf/">Compress PDF</a>.</p>`],
        ['Frequently asked questions', `<p><b>Are my photos uploaded?</b> No. They are compressed by your browser, on your device.</p>
<p><b>Can I get an exact size in KB?</b> The tool does not target an exact number. Use the settings above and adjust one step if needed.</p>
<p><b>Does it keep GIF animations?</b> No, only the first frame is kept.</p>
<p><b>Can I do it on my phone?</b> Yes. Choose photos from your gallery in the mobile browser.</p>`],
      ],
    },
  ];

  const bySlug = Object.fromEntries(LIST.map((g) => [g.slug, g]));
  const words = (g) => (g.lead + g.sections.map(([h, b]) => h + ' ' + b).join(' ')).replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  const readMin = (g) => Math.max(2, Math.round(words(g) / 200));
  const fmtDate = (d) => new Date(d + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  const related = (g) => LIST.filter((x) => x !== g).map((x, i) => [x, x.tools.filter((id) => g.tools.includes(id)).length * 100 - i]).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([x]) => x);
  const forTool = (id) => LIST.filter((g) => g.tools.includes(id));
  const card = (g, h = 'h3') => `<a class="guide-card" href="/guides/${g.slug}/"><${h}>${g.title}</${h}><p>${g.lead}</p><span>Read the guide · ${readMin(g)} min →</span></a>`;

  function renderIndex(app) {
    document.title = 'PDF Guides – How to Edit, Convert & Sign PDFs | AI PDF Guru';
    (window.paintApp || ((el, h) => { el.innerHTML = h; }))(app, `
      <section class="tool-hero"><div class="container">
        <div class="breadcrumb"><a href="/">Home</a> <span>›</span> <span>Guides</span></div>
        <h1>PDF guides</h1>
        <p>Simple, step-by-step answers to the most common questions: editing text, converting to Word or Excel, deleting pages, signing, and making PDFs, images and videos smaller.</p>
      </div></section>
      <div class="container guide-list">${LIST.map((g) => card(g, 'h2')).join('')}</div>`);
  }

  function render(slug, app) {
    const g = bySlug[slug];
    if (!g) return false;
    const tools = window.AppTools ? g.tools.map((id) => AppTools.TOOLS.find((t) => t.id === id)).filter(Boolean) : [];
    const main = tools[0];
    document.title = g.title.length <= 49 ? `${g.title} | AI PDF Guru` : g.title;
    (window.paintApp || ((el, h) => { el.innerHTML = h; }))(app, `
      <article class="guide">
        <header class="tool-hero"><div class="container">
          <div class="breadcrumb"><a href="/">Home</a> <span>›</span> <a href="/guides/">Guides</a> <span>›</span> <span>${g.title}</span></div>
          <h1>${g.title}</h1>
          <p>${g.lead}</p>
          <p class="guide-meta">Updated <time datetime="${g.date || UPDATED}">${fmtDate(g.date || UPDATED)}</time> · ${readMin(g)} min read</p>
        </div></header>
        <div class="container guide-body">
          ${main ? `<div class="guide-cta"><b>Try it now:</b> <a class="btn btn-primary" href="/${main.id}/">${main.name} — free</a></div>` : ''}
          ${g.sections.map(([h, b]) => `<h2>${h}</h2>${b}`).join('\n')}
          ${main ? `<div class="guide-cta end"><div><b>Ready?</b> ${main.desc}</div><a class="btn btn-primary btn-lg" href="/${main.id}/">Open ${main.name}</a></div>` : ''}
        </div>
      </article>
      ${tools.length ? `<div class="container related"><h3>Tools used in this guide</h3><div class="tool-grid">${tools.map((t) => window.AppTools.card(t)).join('')}</div></div>` : ''}
      <div class="container related"><h3>More guides</h3><div class="guide-list">${related(g).map(card).join('')}</div></div>`);
    return true;
  }

  return { LIST, UPDATED, render, renderIndex, forTool, words };
})();
