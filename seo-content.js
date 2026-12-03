/* AI PDF Guru — SEO texts: page titles, meta descriptions and the help/FAQ content shown on every tool page. */
window.SeoContent = (() => {
  const SITE = { url: 'https://aipdfguru.com', name: 'AI PDF Guru', email: 'contact@aipdfguru.com' };

  const home = {
    title: 'AI PDF Guru – Free PDF Editor & Converter Online',
    meta: 'Edit text in PDFs, sign, merge, split, compress and convert PDF to Word, Excel, PowerPoint or JPG. Free, no sign-up — your files never leave your device.',
  };

  // shared questions added at the end of every tool FAQ
  const T = (s, v) => (window.I18n ? I18n.T(s, v) : s.replace(/\{(\w+)\}/g, (_, k) => v[k]));
  const common = (name) => [
    [T('Is {name} free?', { name }), T('Yes. {name} on AI PDF Guru is completely free, with no account, no watermark and no limit on the number of files.', { name })],
    [T('Are my files uploaded to a server?'), T('No. Your files are processed by your own web browser, on your device. They are never sent to our servers, so nobody else can see them.')],
  ];

  const TXT = {
    'edit-pdf': {
      title: 'Edit PDF Online Free – Change Text in a PDF | AI PDF Guru',
      meta: 'Edit PDF files online for free: change existing text, add text, images, shapes, highlights and signatures. No sign-up, no upload — works in your browser.',
      intro: [
        'AI PDF Guru lets you edit a PDF the way you would edit a normal document. Choose <b>Edit text</b>, click any line, and type: names, dates, prices and typos are changed in place, using the closest matching font, size and colour.',
        'When you download, the original words are removed from the file and replaced with yours — so searching or copying text from the PDF shows only the new version. You can also add new text boxes, images, shapes, highlights, comments and your signature.',
      ],
      points: ['Change existing text directly in the PDF', 'Add text in any language, including Arabic', 'Insert images, shapes, arrows and highlights', 'Reorder, rotate, duplicate or delete pages'],
      faq: [
        ['Can I change the existing text of a PDF?', 'Yes. Open the editor, select <b>Edit text</b> and click the line you want to change. Only the words you edit are rewritten; the rest of the line keeps its original font.'],
        ['Can I edit a scanned PDF?', 'Scanned pages are pictures, so their text can\'t be edited directly. You can still cover areas with white-out and type new text on top.'],
      ],
    },
    'sign-pdf': {
      title: 'Sign PDF Online Free – Add Your Signature | AI PDF Guru',
      meta: 'Sign PDF documents online for free. Draw or type your signature and place it on contracts, forms and invoices. No account, no upload.',
      intro: [
        'Sign contracts, rental agreements, forms and invoices in seconds. Draw your signature with the mouse or your finger, or type your name and pick a handwritten style, then drop it anywhere on the page.',
        'You can move and resize the signature, add the date or your initials with a text box, and download the signed PDF straight away.',
      ],
      points: ['Draw or type your signature', 'Choose the ink colour', 'Place, move and resize it on any page', 'Add dates, initials and text'],
      faq: [
        ['Is this a legally binding electronic signature?', 'It is a simple electronic signature (an image of your signature on the document). It is accepted for many everyday documents, but some contracts require a qualified or certified digital signature — check the rules that apply to you.'],
        ['Can I sign on my phone?', 'Yes. Open the tool in your mobile browser and draw your signature with your finger.'],
      ],
    },
    'annotate-pdf': {
      title: 'Annotate PDF Online Free – Highlight & Comment | AI PDF Guru',
      meta: 'Highlight, draw, add shapes, arrows and comments to PDF files online. Free PDF annotator that works in your browser — no sign-up.',
      intro: [
        'Review documents like a pro: highlight important passages, draw freehand, add rectangles, ellipses and arrows, and leave sticky-note comments.',
        'Comments are saved as real PDF comments, so they show up in Adobe Acrobat, Preview and any other PDF reader.',
      ],
      points: ['Highlighter in several colours', 'Freehand drawing, shapes and arrows', 'Sticky-note comments saved as real PDF annotations', 'White-out to hide content'],
      faq: [['Will my comments appear in other PDF readers?', 'Yes. Sticky notes are saved as standard PDF text annotations, which Acrobat, Preview, Edge and Chrome can display.']],
    },
    'add-watermark': {
      title: 'Add Watermark to PDF Online Free | AI PDF Guru',
      meta: 'Add a text watermark such as CONFIDENTIAL or DRAFT to every page of a PDF. Choose size, colour, opacity and angle. Free and private.',
      intro: [
        'Protect and label your documents with a watermark. Type any text — “CONFIDENTIAL”, “DRAFT”, “COPY” or your company name — and stamp it across every page.',
        'Adjust the font size, colour, transparency and angle. Arabic and other non-Latin text is supported.',
      ],
      points: ['Any text, in any language', 'Control size, colour, opacity and rotation', 'Applied to every page at once'],
      faq: [['Can the watermark be removed?', 'The watermark is drawn on the pages of the new PDF. A determined person with editing software could still edit it, so for strong protection combine it with other measures.']],
    },
    'add-page-numbers': {
      title: 'Add Page Numbers to PDF Online Free | AI PDF Guru',
      meta: 'Number the pages of your PDF online. Choose the position, format and starting number. Free, fast and private — no upload needed.',
      intro: [
        'Add page numbers to reports, theses, contracts and manuals in a few clicks. Choose where the numbers go and how they look — for example “1”, “Page 1” or “1 / 10”.',
      ],
      points: ['Choose position on the page', 'Several number formats', 'Works on any PDF size and orientation'],
      faq: [['Can I skip the cover page?', 'Yes — set the first page to number and the starting number in the options.']],
    },
    'merge-pdf': {
      title: 'Merge PDF Online Free – Combine PDF Files | AI PDF Guru',
      meta: 'Merge PDF files online for free. Combine several PDFs into one document in the order you choose. No limits, no sign-up, files stay on your device.',
      intro: [
        'Combine invoices, scans, chapters or reports into one tidy PDF. Add as many files as you like, put them in the right order, and merge them in a second.',
        'Links, text and image quality are kept, because the original pages are copied into the new file rather than re-printed.',
      ],
      points: ['Merge any number of PDFs', 'Reorder files before merging', 'Original quality is kept'],
      faq: [['Is there a limit on the number of files?', 'No fixed limit. Very large files depend on the memory of your device.']],
    },
    'split-pdf': {
      title: 'Split PDF Online Free – Separate PDF Pages | AI PDF Guru',
      meta: 'Split a PDF into single pages, custom page ranges or fixed-size parts. Free online PDF splitter — no upload, results in a ZIP file.',
      intro: [
        'Break a large PDF into smaller files: one file per page, custom ranges such as 1-3, 4-6, or chunks of a fixed number of pages.',
        'All the parts are packed into a single ZIP file for easy download.',
      ],
      points: ['One PDF per page', 'Custom page ranges', 'Every N pages', 'Download everything as a ZIP'],
      faq: [['How do I write page ranges?', 'Use commas and dashes, for example <code>1-3, 5, 8-</code>. “8-” means from page 8 to the end.']],
    },
    'organize-pdf': {
      title: 'Organize PDF Pages Online – Reorder, Rotate, Delete | AI PDF Guru',
      meta: 'Reorder PDF pages with drag and drop, rotate, duplicate, insert blank pages or delete pages. Free online PDF organizer.',
      intro: ['See every page as a thumbnail and drag them into the right order. Rotate pages, duplicate them, insert blank pages or remove the ones you don\'t need, then save the new PDF.'],
      points: ['Drag-and-drop page ordering', 'Rotate, duplicate and delete pages', 'Insert blank pages', 'Add pages from other PDFs or images'],
      faq: [['Can I add pages from another file?', 'Yes. Use “Add files” in the editor to insert pages from another PDF or from images.']],
    },
    'extract-pdf-pages': {
      title: 'Extract Pages from PDF Online Free | AI PDF Guru',
      meta: 'Select the pages you need and save them as a new PDF, or as separate files. Free online page extractor — private and fast.',
      intro: ['Need only a few pages from a long document? Click the pages you want to keep and save them as a new PDF — or as one file per page.'],
      points: ['Click to select pages', 'Quick buttons for odd or even pages', 'Save as one PDF or separate files'],
      faq: [['Does the original file change?', 'No. A new PDF is created; your original file is not modified.']],
    },
    'delete-pdf-pages': {
      title: 'Delete Pages from PDF Online Free | AI PDF Guru',
      meta: 'Remove unwanted pages from a PDF online. Click the pages to delete and download the cleaned file. Free, no sign-up, no upload.',
      intro: ['Remove blank pages, ads, duplicates or confidential pages from your PDF. Click the pages to delete, check the preview, and download the new file.'],
      points: ['Visual page selection', 'Preview before saving', 'Keeps the quality of the remaining pages'],
      faq: [['Can I undo a deletion?', 'Your original file is never changed. If you remove the wrong page, just start again with the original.']],
    },
    'rotate-pdf': {
      title: 'Rotate PDF Online Free – Turn PDF Pages | AI PDF Guru',
      meta: 'Rotate PDF pages online: turn single pages or the whole document 90° or 180° and save it permanently. Free and private.',
      intro: ['Fix scans and photos that came out sideways or upside down. Rotate individual pages or every page at once, and save the PDF with the correct orientation.'],
      points: ['Rotate single pages or all pages', 'Left, right or 180°', 'Rotation is saved in the file'],
      faq: [['Will the rotation stay when I open the file elsewhere?', 'Yes. The new orientation is saved in the PDF.']],
    },
    'compress-pdf': {
      title: 'Compress PDF Online Free – Reduce PDF File Size | AI PDF Guru',
      meta: 'Reduce PDF file size online so it fits email and upload limits. Choose the compression level. Free, no sign-up — files never leave your device.',
      intro: [
        'Make large PDFs small enough for email attachments, job applications and government portals. Pick a compression level and see the new size before you download.',
        'Light compression keeps text selectable. Stronger levels redraw each page as an optimised image for the smallest possible file.',
      ],
      points: ['Several compression levels', 'Shows the size before and after', 'Strong mode for very large scans'],
      faq: [['Why is text not selectable after strong compression?', 'Strong compression turns each page into an optimised image. Choose a lighter level if you need to keep the text selectable.'], ['Why did my file not get smaller?', 'Some PDFs are already well optimised. Try a stronger level.']],
    },
    'crop-pdf': {
      title: 'Crop PDF Online Free – Trim PDF Margins | AI PDF Guru',
      meta: 'Crop the margins of PDF pages online. Remove white borders and focus on the content. Free online PDF cropper that works in your browser.',
      intro: ['Trim white margins, scanner borders or unwanted areas from the edges of your pages. Preview the result and apply it to the whole document.'],
      points: ['Set margins to remove', 'Live preview', 'Applied to every page'],
      faq: [['Is the cropped content deleted?', 'Cropping hides the area outside the new page box. Treat it as hidden rather than permanently removed.']],
    },
    'compress-image': {
      title: 'Compress Image Online Free – Reduce JPG & PNG | AI PDF Guru',
      meta: 'Compress JPG, PNG and WebP images online for free. Reduce photo size in KB for email, forms and websites. No upload, no sign-up, many images at once.',
      intro: [
        'Make photos and pictures lighter for email, online forms, websites and messaging apps. Choose a quality and a maximum size, add one image or a hundred, and download the smaller files in seconds.',
        'Images are compressed by your own browser: they are never uploaded, which matters for photos of IDs, documents and family pictures.',
      ],
      points: ['JPG, PNG, WebP and GIF accepted', 'Choose quality and maximum width', 'Many images at once, downloaded as a ZIP', 'Transparent images are kept transparent (WebP)'],
      faq: [
        ['How do I reduce an image to under 100 KB or 200 KB?', 'Choose “Recommended” or “Smallest” and a maximum size of 1280 or 800 px. Most photos then drop well under 200 KB.'],
        ['Will my photos lose quality?', 'With “High” or “Recommended”, the difference is very hard to see. “Smallest” is meant for web pages and messages.'],
      ],
    },
    'compress-video': {
      title: 'Compress Video Online Free – Reduce MP4 Size | AI PDF Guru',
      meta: 'Compress MP4, MOV and WebM videos online for free. Make videos small enough for WhatsApp, email or upload forms. No upload, no watermark, no sign-up.',
      intro: [
        'Shrink a video so it fits WhatsApp, email or an upload form. Pick a quality and a resolution (1080p, 720p or 480p) and the video is re-encoded right in your browser.',
        'Your video never leaves your device. Compression runs in real time, so a 2-minute video takes about 2 minutes; keep the tab open until it finishes.',
      ],
      points: ['MP4, MOV and WebM accepted', 'Choose quality and resolution', 'Sound is kept', 'No watermark and no upload'],
      faq: [
        ['Which format do I get?', 'MP4 in Chrome, Edge and Safari; WebM in Firefox. Both play on phones and in browsers.'],
        ['Why does it take as long as the video?', 'The video is played and re-recorded by your browser, frame by frame, without sending it to a server. That keeps it private, but it runs at normal playback speed.'],
      ],
    },
    'compress-office': {
      title: 'Compress Word & PowerPoint Files Online Free | AI PDF Guru',
      meta: 'Reduce the size of DOCX, PPTX and XLSX files online for free. Pictures inside are optimised; text and layout stay the same. No upload, no sign-up.',
      intro: [
        'Word documents and PowerPoint presentations get heavy because of the photos inside them. This tool resizes and recompresses those pictures and packs the file tighter, so it is easy to email or upload.',
        'Text, tables, slides and formatting are not touched, and the file is processed in your browser without being uploaded.',
      ],
      points: ['Works with .docx, .pptx and .xlsx', 'Text and layout unchanged', 'Two compression levels', 'Shows the size before and after'],
      faq: [
        ['How much smaller will my file get?', 'It depends on the pictures: presentations full of photos often shrink by more than half, while text-only documents barely change.'],
        ['Can I compress old .doc or .ppt files?', 'Not yet. Save them as .docx or .pptx first, then compress them.'],
      ],
    },
    'pdf-to-word': {
      title: 'PDF to Word Converter Online Free – PDF to DOCX | AI PDF Guru',
      meta: 'Convert PDF to editable Word (.docx) online for free. Keeps paragraphs, bold text, sizes and tables. No sign-up, no upload — private conversion.',
      intro: [
        'Turn a PDF into a Word document you can edit. The converter rebuilds paragraphs, headings, bold and italic text, font sizes and tables, so you can keep working in Microsoft Word, Google Docs or LibreOffice.',
        'Prefer an exact copy of the layout? Choose <b>Exact look</b> to place every page in Word as a picture.',
      ],
      points: ['Editable paragraphs, headings and tables', 'Bold, italic and font sizes kept', 'Arabic right-to-left text supported', '“Exact look” mode for complex layouts'],
      faq: [['Can it convert scanned PDFs?', 'Scanned pages have no real text, so they are added to the Word file as images. Text recognition (OCR) is not available yet.'], ['Which Word versions can open the file?', 'The .docx file opens in Word 2007 and newer, Google Docs, LibreOffice and Pages.']],
    },
    'pdf-to-jpg': {
      title: 'PDF to JPG Converter Online Free | AI PDF Guru',
      meta: 'Convert every page of a PDF to high-quality JPG images online. Free, fast, no upload — download all images in a ZIP file.',
      intro: ['Turn the pages of a PDF into JPG pictures for presentations, social media or websites. Every page becomes one image, and all the images are downloaded together in a ZIP file.'],
      points: ['One JPG per page', 'High-quality rendering', 'All images in one ZIP'],
      faq: [['JPG or PNG — which should I choose?', 'JPG makes smaller files, good for photos. PNG is lossless and sharper for text and diagrams.']],
    },
    'pdf-to-png': {
      title: 'PDF to PNG Converter Online Free | AI PDF Guru',
      meta: 'Convert PDF pages to lossless PNG images online. Sharp text and diagrams, free and private. All images downloaded in a ZIP.',
      intro: ['Export each page of your PDF as a crisp, lossless PNG image — ideal for diagrams, screenshots and documents with small text.'],
      points: ['Lossless PNG images', 'Sharp text and lines', 'All pages in one ZIP'],
      faq: [['Why are PNG files bigger than JPG?', 'PNG keeps every pixel exactly (lossless), which gives sharper results but larger files.']],
    },
    'pdf-to-excel': {
      title: 'Free PDF to Excel Converter – Tables to .xlsx | AI PDF Guru',
      meta: 'Free PDF to Excel converter: tables from invoices, bank statements and reports become .xlsx sheets with real numbers. Runs in your browser, no upload.',
      intro: [
        'Pull tables out of invoices, bank statements and reports into an Excel spreadsheet. Columns are detected from the position of the text, and numbers such as “1,250.50” or “12.8%” become real values you can calculate with.',
        'Choose one sheet per page, or put everything on a single sheet for easier sorting and filtering.',
      ],
      points: ['Detects columns automatically', 'Numbers and percentages become real values', 'One sheet per page or a single sheet'],
      how: {
        title: 'How to convert PDF to Excel',
        steps: [
          '<b>Add your PDF.</b> Drop it in the box above, or choose it from your computer or phone. Your browser reads the file; it is not uploaded.',
          '<b>Choose the sheet layout.</b> “One sheet per page” keeps pages apart. “Everything in one sheet” puts all rows together, which is easier to sort and filter when a statement runs over several pages.',
          '<b>Convert.</b> Each line of text becomes a row, columns are worked out from where the text sits, and values like 1,250.50, 1.250,50, (75.00) or 12.8% become real numbers.',
          '<b>Download the .xlsx file</b> and open it in Excel, Google Sheets, Numbers or LibreOffice. Check merged cells and totals before you rely on them.',
        ],
      },
      labels: {
        uses: 'Use cases: invoices, bank statements and report tables',
        ability: 'Honest limits: scanned PDFs, complex tables and merged cells',
      },
      faq: [
        ['Can I convert a scanned PDF to Excel?', 'Not directly: a scanned page is a picture with no text to read, so the spreadsheet would be empty. Run the file through <a href="/ocr-pdf/">OCR PDF</a> first to add a text layer, then convert the result here. How well it works depends on the quality of the scan.'],
        ['Do I get an .xlsx or a .csv file?', 'An .xlsx file (Excel workbook). If you need CSV, open the .xlsx in Excel or Google Sheets and save or download it as CSV.'],
      ],
    },
    'pdf-to-pptx': {
      title: 'PDF to PowerPoint Online Free – PDF to PPTX | AI PDF Guru',
      meta: 'Convert PDF to PowerPoint (.pptx) online. Every page becomes a slide, ready to present. Free, no sign-up, no upload.',
      intro: ['Present a PDF in PowerPoint, Keynote or Google Slides. Every page becomes a full slide at the size of the original, and you can add your own notes, text and animations on top.'],
      points: ['One slide per page', 'Choose the image quality', 'Opens in PowerPoint, Keynote and Google Slides'],
      faq: [['Can I edit the text on the slides?', 'Each page is placed on the slide as a picture, so the original text is not editable. You can add new text boxes on top.']],
    },
    'pdf-to-html': {
      title: 'PDF to HTML Converter Online Free | AI PDF Guru',
      meta: 'Convert PDF to an HTML web page online. Keep the original look with selectable text, or create a clean, mobile-friendly article. Free.',
      intro: ['Publish a PDF on the web. Choose <b>Same as PDF</b> to keep the exact look with selectable, searchable text, or <b>Reflowing text</b> for a clean article that adapts to phones.'],
      points: ['Exact-look mode with selectable text', 'Reflowing mode for mobile', 'Single self-contained HTML file'],
      faq: [['Are images included?', 'Yes. Everything is embedded in a single HTML file, so you can upload or email it as it is.']],
    },
    'pdf-to-epub': {
      title: 'PDF to EPUB Converter Online Free | AI PDF Guru',
      meta: 'Convert PDF to EPUB e-book online. Text reflows on phones, tablets and e-readers, with a table of contents. Free and private.',
      intro: ['Read PDFs comfortably on a phone or e-reader. The text is rebuilt into paragraphs that reflow to fit any screen, with a table of contents for easy navigation.'],
      points: ['Reflowable text', 'Table of contents', 'Works with Apple Books, Google Play Books and most e-readers'],
      faq: [['Does it work with Kindle?', 'Recent Kindle apps and the Send to Kindle service accept EPUB files.']],
    },
    'pdf-to-text': {
      title: 'PDF to Text Converter Online Free – Extract Text | AI PDF Guru',
      meta: 'Extract all the text from a PDF into a plain .txt file online. Free, instant and private — no upload required.',
      intro: ['Copy all the text out of a PDF in one go. The text of every page is saved into a plain .txt file you can open anywhere.'],
      points: ['Extracts text from every page', 'Plain .txt output', 'Works with Arabic and other languages'],
      faq: [['Why is the text file empty?', 'The PDF is probably a scan (pictures of pages). Text recognition (OCR) is not available yet.']],
    },
    'word-to-pdf': {
      title: 'Word to PDF Converter Online Free – DOCX to PDF | AI PDF Guru',
      meta: 'Convert Word documents (.docx) to PDF online for free. Headings, lists, tables and images are kept. No sign-up, no upload.',
      intro: ['Turn a Word document into a PDF that looks the same on every device. Headings, paragraphs, lists, tables and images are kept.'],
      points: ['Keeps headings, lists, tables and images', 'Right-to-left text supported', 'A4 pages'],
      faq: [['Is the text selectable in the PDF?', 'Pages are rendered as high-resolution images, so the text is not selectable. Some advanced Word layouts may look slightly different.'], ['Can I convert .doc files?', 'Only the newer .docx format is supported. Save old .doc files as .docx first.']],
    },
    'jpg-to-pdf': {
      title: 'JPG to PDF Converter Online Free – Images to PDF | AI PDF Guru',
      meta: 'Convert JPG photos and scans into one PDF online. Reorder images, choose page size and margins. Free, private and fast.',
      intro: ['Turn photos of documents, receipts or ID cards into a single PDF. Add several images, put them in order and create the PDF in one click.'],
      points: ['Many images into one PDF', 'Reorder before converting', 'Page size and margin options'],
      faq: [['Which image formats work?', 'JPG, PNG, WebP and GIF images are supported.']],
    },
    'png-to-pdf': {
      title: 'PNG to PDF Converter Online Free | AI PDF Guru',
      meta: 'Convert PNG, WebP or GIF images to PDF online. Combine several images into one document. Free, no sign-up, no upload.',
      intro: ['Combine screenshots, diagrams and other images into a single PDF document, in the order you choose.'],
      points: ['PNG, WebP and GIF supported', 'Several images per PDF', 'Reorder before converting'],
      faq: [['Is transparency kept?', 'Transparent areas are placed on a white page in the PDF.']],
    },
    'excel-to-pdf': {
      title: 'Excel to PDF Converter Online Free – XLSX to PDF | AI PDF Guru',
      meta: 'Convert Excel spreadsheets (.xlsx, .xls, .csv) to PDF online. Every sheet included, wide sheets in landscape. Free and private.',
      intro: ['Share spreadsheets as clean PDF documents. Every sheet is added, and wide tables automatically switch to landscape pages.'],
      points: ['Supports .xlsx, .xls, .ods and .csv', 'All sheets included', 'Automatic landscape for wide tables'],
      faq: [['Are charts included?', 'Cell values and tables are converted. Charts and images inside the workbook are not included.']],
    },
    'pptx-to-pdf': {
      title: 'PowerPoint to PDF Online Free – PPTX to PDF | AI PDF Guru',
      meta: 'Convert PowerPoint presentations (.pptx) to PDF online. One page per slide with text, shapes, pictures and tables. Free, no upload.',
      intro: ['Turn a presentation into a PDF handout. Every slide becomes one page at the original size, with its text, shapes, pictures and tables.'],
      points: ['One PDF page per slide', 'Text, bullets, shapes, pictures and tables', 'Same size as the presentation'],
      faq: [['Are charts and animations kept?', 'Charts, SmartArt and animations are not included. Fonts are replaced with similar standard fonts.']],
    },
    'html-to-pdf': {
      title: 'HTML to PDF Converter Online Free | AI PDF Guru',
      meta: 'Convert an HTML file to PDF online. The page is laid out on A4 paper without running scripts. Free and private.',
      intro: ['Save an HTML page as a printable PDF. The page is laid out on A4 paper, with page breaks placed between paragraphs and images.'],
      points: ['A4 layout with smart page breaks', 'Embedded images supported', 'Scripts are not run, for safety'],
      faq: [['Why are some images missing?', 'Images referenced with relative paths are not inside the HTML file, so they can\'t be loaded. Use embedded images or full https links.']],
    },
    'epub-to-pdf': {
      title: 'EPUB to PDF Converter Online Free | AI PDF Guru',
      meta: 'Convert EPUB e-books to PDF online. Chapters start on new pages and images are included. Free, no sign-up, no upload.',
      intro: ['Print an e-book or read it on any device as a PDF. Each chapter starts on a new page, and images are included.'],
      points: ['Chapters on new pages', 'Images included', 'Right-to-left books supported'],
      faq: [['Can I convert DRM-protected e-books?', 'No. Only EPUB files without copy protection (DRM) can be opened.']],
    },
  };

  // longer help sections (when to use, limits, comparison, tips, more questions) for the most searched tools
  const MORE = {
    'edit-pdf': {
      uses: [
        'Fix a typo, a wrong date or a misspelled name in a contract or a letter before you send it.',
        'Update a price, a quantity or an address on an invoice or a quote without rebuilding the whole document.',
        'Fill in a form that was not made to be filled in, by adding text boxes on the blank lines.',
        'Highlight key passages and add comments when you review a report with colleagues.',
        'Add your signature, a logo or a stamp image to a document you received by email.',
      ],
      can: [
        'Change the existing text of a line, keeping the rest of the line in its original font',
        'Really remove the old words from the file when you download, not just cover them',
        'Add text in any language, images, shapes, arrows, highlights and sticky notes',
        'Reorder, rotate, duplicate and delete pages, and add pages from other files',
      ],
      cannot: [
        'Edit the text of scanned pages, which are pictures (use white-out and type over them instead)',
        'Reflow a whole paragraph: each line is edited on its own',
        'Always match a rare font exactly — the closest standard font is used when the original is not embedded',
        'Open very large files on devices with little memory',
      ],
      compare: [
        'Desktop PDF editors are powerful, but they usually need an installation, a paid licence and an account. For quick corrections — a date, a name, an amount — opening a browser tab is faster, and the result looks the same.',
        'The main difference is privacy and convenience: AI PDF Guru works on any computer or phone without installing anything, and your file is processed on your device. For heavy layout work on long documents, a desktop editor or a word processor is still the better tool.',
      ],
      tips: [
        'Change only the words that are wrong: short edits blend in better than rewriting a whole line.',
        'Zoom in before you click a line, so you select exactly the text you want.',
        'Keep a copy of the original file, especially for official documents.',
        'If you need to rewrite whole paragraphs, convert the PDF to Word, edit it, then convert it back.',
      ],
      faq: [
        ['Will the edited text look the same as the rest of the document?', 'The editor uses the font, size and colour that best match the original text. When the original font is embedded in the PDF, the result is usually identical; otherwise a very similar standard font is used.'],
        ['Is the old text still hidden inside the file?', 'No. When you download, the original words are removed from the PDF and replaced with yours, so they cannot be found by searching or copying.'],
        ['Can I edit a PDF on my phone?', 'Yes, the editor works in mobile browsers. For long documents, a larger screen is more comfortable.'],
        ['Is there a page or file size limit?', 'There is no fixed limit. Very large files depend on the memory of your device.'],
      ],
    },
    'pdf-to-word': {
      uses: [
        'Reuse the text of a report, a CV or a contract that you only have as a PDF.',
        'Make large changes to a document — new paragraphs, new sections — that are easier in a word processor.',
        'Get tables out of a PDF so you can update the figures in Word.',
        'Prepare a document for translation or proofreading in Word, Google Docs or LibreOffice.',
      ],
      can: [
        'Rebuild paragraphs, headings, bold and italic text, font sizes and tables',
        'Handle Arabic and other right-to-left text',
        'Place every page as a picture with the “Exact look” mode, for a perfect visual copy',
        'Produce a standard .docx file that opens in Word, Google Docs, LibreOffice and Pages',
      ],
      cannot: [
        'Recognise text in scanned pages (OCR is not available yet) — those pages are added as images',
        'Keep complex designs pixel-perfect in editable mode: brochures and posters may move slightly',
        'Convert charts and drawings into editable Word objects',
        'Use fonts that are not installed on your computer — Word replaces them with similar ones',
      ],
      compare: [
        'Desktop converters and office suites can open PDFs too, but they usually require an installation or a subscription, and some upload your file to a cloud service. AI PDF Guru converts the file in your browser, so it never leaves your device.',
        'For simple documents — letters, reports, CVs, contracts — the result is very close to what a desktop tool gives. For heavily designed pages, choose “Exact look”, or edit the PDF directly instead of converting it.',
      ],
      tips: [
        'Choose “Editable text” for documents you want to rewrite, and “Exact look” when appearance matters more than editing.',
        'If you only need to change a few words, edit the PDF directly: the layout stays exactly the same.',
        'Check tables after conversion, especially those with merged cells.',
        'When you have finished in Word, convert the document back to PDF to share it.',
      ],
      faq: [
        ['Will my tables be kept?', 'Yes. Tables are rebuilt as real Word tables. Check complex tables with merged cells after conversion.'],
        ['Does it keep images?', 'Yes, images placed on the pages are included in the Word document.'],
        ['Can I convert several PDFs at once?', 'Convert them one after the other. Each conversion only takes a few seconds.'],
        ['Is the conversion private?', 'Yes. The PDF is read and converted by your browser; it is never uploaded.'],
      ],
    },
    'compress-pdf': {
      uses: [
        'Send a PDF by email when it is over the attachment limit of your mailbox.',
        'Upload documents to a job portal, a university or a government website with a size limit.',
        'Share scanned contracts, receipts or ID documents on messaging apps.',
        'Save space when you archive many scanned documents.',
      ],
      can: [
        'Clean up the file structure without changing the content (Basic level)',
        'Strongly reduce scanned and image-heavy PDFs (Recommended and Strong levels)',
        'Show the size before and after, so you can choose another level if needed',
        'Keep the original file unchanged — a new compressed copy is created',
      ],
      cannot: [
        'Keep text selectable with the Recommended and Strong levels, which turn pages into optimised images',
        'Make an already optimised PDF much smaller',
        'Guarantee a specific target size',
        'Compress password-protected files that the browser cannot open',
      ],
      compare: [
        'Desktop PDF software often offers many expert settings. Most people only need a smaller file that still looks good, which is what the three levels here are designed for.',
        'Online compressors usually upload your document to their servers. Here the compression runs on your own device, which matters for passports, payslips and contracts that portals often ask for.',
      ],
      tips: [
        'Start with “Recommended”: it usually gives a big reduction with good quality.',
        'Use “Basic” if the text must stay selectable or searchable.',
        'If the file is still too large, delete pages you do not need or split the PDF.',
        'Scan documents at 150–200 dpi rather than 600 dpi to avoid huge files in the first place.',
      ],
      faq: [
        ['How much smaller will my file be?', 'It depends on the content. Scans and photo-heavy PDFs often shrink by 50–90% with the Recommended level; text-only PDFs shrink less.'],
        ['Will the quality be good enough to print?', 'The Recommended level (150 dpi) prints well for most documents. Use Basic for the best print quality.'],
        ['Can I compress several files?', 'Compress them one after the other; each file only takes a few seconds.'],
      ],
    },
    'merge-pdf': {
      uses: [
        'Combine the documents of an application — CV, cover letter, diplomas — into a single file.',
        'Put several invoices or receipts together for an expense report.',
        'Join the chapters of a report or a thesis that were exported separately.',
        'Gather scanned pages into one PDF before sending them.',
      ],
      can: [
        'Merge any number of PDF files in the order you choose',
        'Keep text, links and image quality, because pages are copied as they are',
        'Handle files of different page sizes and orientations',
        'Let you reorder, rotate or delete pages afterwards with Organize PDF',
      ],
      cannot: [
        'Keep the bookmarks (outline) of the original files',
        'Open password-protected PDFs',
        'Merge images directly — convert them with JPG to PDF first',
        'Handle extremely large files on devices with little memory',
      ],
      compare: [
        'Desktop software can merge PDFs too, but it takes longer to open and often needs a licence. In a browser tab, merging takes a few seconds and works the same on Windows, Mac, Linux and phones.',
        'Unlike most online services, your documents are not uploaded: the merge happens on your device.',
      ],
      tips: [
        'Name your files with numbers (01, 02, 03…) so they appear in the right order.',
        'Use the arrows to fix the order before merging — it is faster than rearranging pages afterwards.',
        'If the merged file is too large to send, run it through Compress PDF.',
      ],
      faq: [
        ['Will the quality change after merging?', 'No. Pages are copied without being re-rendered, so text and images stay exactly the same.'],
        ['Can I merge PDFs with different page sizes?', 'Yes. Each page keeps its own size and orientation.'],
        ['Can I merge PDFs on my phone?', 'Yes. Select several files at once in your mobile browser.'],
      ],
    },
    'sign-pdf': {
      uses: [
        'Sign a rental agreement, a quote or a delivery note you received by email.',
        'Approve an internal document or a purchase order without printing it.',
        'Sign a school or medical form from your phone.',
        'Add your initials and the date to each page of a contract.',
      ],
      can: [
        'Create a signature by drawing it or by typing your name in a handwritten style',
        'Choose the ink colour and place, move and resize the signature on any page',
        'Add dates, initials and text boxes next to the signature',
        'Work on computers and phones without installing anything',
      ],
      cannot: [
        'Create a certificate-based (qualified) digital signature',
        'Verify the identity of the signer or send the document to other signers',
        'Lock the document against later changes',
      ],
      compare: [
        'Electronic signature platforms add identity checks, signing workflows and audit trails, and usually charge a monthly fee. They are the right choice when a contract legally requires them.',
        'For everyday documents, a simple electronic signature — your signature placed on the PDF — is often enough, and it takes less than a minute here, for free and without uploading the document.',
      ],
      tips: [
        'Draw your signature larger than you need, then make it smaller on the page: it looks sharper.',
        'Use dark blue or black ink so the signature stays readable when printed.',
        'Check whether the document legally requires a qualified signature before you send it.',
      ],
      faq: [
        ['Is my signature saved anywhere?', 'No. Your signature exists only in your browser while you work and in the PDF you download.'],
        ['Can I sign several pages?', 'Yes. Place the signature, or your initials, on as many pages as you need.'],
        ['Can I type my signature instead of drawing it?', 'Yes. Type your name and choose a handwritten style.'],
      ],
    },
    'split-pdf': {
      uses: [
        'Send only the pages someone needs instead of the whole document.',
        'Separate a scan that contains several documents into individual files.',
        'Cut a long book or report into chapters.',
        'Get under an upload size limit by sending the document in several parts.',
      ],
      can: [
        'Save every page as its own PDF',
        'Split by custom ranges such as 1-3, 4-6, 7-',
        'Split into parts with a fixed number of pages',
        'Pack all the parts into one ZIP file',
      ],
      cannot: [
        'Split automatically by bookmarks or by file size',
        'Open password-protected PDFs',
        'Change the content of the pages',
      ],
      compare: [
        'Desktop tools can split PDFs, but for a one-off task a browser tab is quicker: no installation, and the same steps on any device.',
        'Your file is split on your device and never uploaded, which matters for contracts and personal documents.',
      ],
      tips: [
        'Use “8-” to mean “from page 8 to the end”.',
        'If you only need a few pages in one file, use Extract Pages instead.',
        'To remove pages rather than separate them, use Delete Pages.',
      ],
      faq: [
        ['Will the split files lose quality?', 'No. Pages are copied as they are, so text and images stay the same.'],
        ['Can I split a PDF into single pages?', 'Yes. Choose “Every page” to get one PDF per page in a ZIP file.'],
        ['What happens if my range has only one part?', 'You get a single PDF instead of a ZIP file.'],
      ],
    },
  };
  // longer help for the other tools (same shape as MORE above; `choose` explains when to pick a similar tool instead)
  Object.assign(MORE, {
    'annotate-pdf': {
      uses: ['Review a draft contract or report and mark what needs to change.', 'Correct homework, theses or articles with highlights and notes.', 'Point out a problem on a plan or a screenshot with arrows and boxes.'],
      can: ['Highlight, underline and draw freehand in several colours', 'Add rectangles, ellipses and arrows', 'Leave sticky-note comments saved as real PDF annotations', 'Hide content with white-out boxes'],
      cannot: ['Change the existing text (use Edit PDF for that)', 'Sync comments live with other people'],
      compare: ['Desktop readers can annotate too, but many need an install or a paid version for comments. In the browser you mark up the file in seconds, and the comments still open in Acrobat, Preview, Chrome or Edge.'],
      choose: ['Use <a href="/edit-pdf/">Edit PDF</a> when you need to change the words themselves, and <a href="/sign-pdf/">Sign PDF</a> when you only need to add your signature.'],
      tips: ['Use one colour per kind of remark (for example yellow for questions, red for errors).', 'Write short comments: they are easier to read in small sticky notes.', 'Download a copy with a new name so you keep the clean original.'],
      faq: [['Can the other person reply to my comments?', 'Yes. Sticky notes are standard PDF comments, so anyone can read and answer them in a PDF reader that supports comments.'], ['Can I annotate on a tablet?', 'Yes. Drawing with a finger or a stylus works in mobile browsers.']],
    },
    'add-watermark': {
      uses: ['Mark drafts with “DRAFT” before sharing them for review.', 'Stamp “CONFIDENTIAL” on documents you send to a limited group.', 'Add your company name to price lists, catalogues or photos in a PDF.', 'Label copies of IDs with “COPY – for rental application only”.'],
      can: ['Write any text across every page at once', 'Set the size, colour, opacity and position (diagonal, centred, top or bottom)', 'Keep the original text of the PDF selectable'],
      cannot: ['Add an image or logo as a watermark (add it with Edit PDF instead)', 'Make the watermark impossible to remove for someone with editing software'],
      compare: ['Office software can add watermarks before you export to PDF, but only if you still have the source file. This tool works on the finished PDF, on any device, without installing anything.'],
      choose: ['To put a number on each page rather than text, use <a href="/add-page-numbers/">Add Page Numbers</a>. To add a logo or stamp image, use <a href="/edit-pdf/">Edit PDF</a>.'],
      tips: ['Use the light or medium opacity so the document stays easy to read.', 'On ID copies, write who the copy is for and the date: it makes misuse harder.', 'Keep a version without the watermark for your own records.'],
      faq: [['Does the watermark appear on every page?', 'Yes, it is added to all pages in one go, whatever their size or orientation.'], ['Will the text under the watermark still be searchable?', 'Yes. The watermark is drawn on top; the original text is not changed.']],
    },
    'add-page-numbers': {
      uses: ['Number a thesis, report or manual before printing it.', 'Help people find their way in a long contract during a meeting (“see page 12”).', 'Number pages after merging several PDFs into one.'],
      can: ['Place numbers in six positions (top or bottom, left, centre or right)', 'Use formats such as “1”, “1 / 10”, “Page 1” or “Page 1 of 10”', 'Start from any number and skip the cover page', 'Choose the font size'],
      cannot: ['Use different numbering styles in different sections (for example Roman numerals for the preface)', 'Add headers or footers with other text'],
      compare: ['Word processors number pages easily, but only in the original document. When all you have is the PDF, numbering it here takes a few seconds and keeps the layout untouched.'],
      choose: ['To write a word such as “DRAFT” on every page instead, use <a href="/add-watermark/">Add Watermark</a>.'],
      tips: ['Merge your files first, then add the numbers, so they run across the whole document.', 'Use “Page 1 of 10” for contracts: readers can see if a page is missing.', 'Check the margins: if the pages already have a footer, put the numbers at the top.'],
      faq: [['Can I start numbering at a page other than 1?', 'Yes. Set “Start at” to any number, and choose to skip the first page if it is a cover.'], ['Are the numbers added as real text?', 'Yes, they are written into the PDF as text, so they print sharply.']],
    },
    'organize-pdf': {
      uses: ['Put scanned pages back in the right order.', 'Build one clean file from several PDFs and remove the pages you do not need.', 'Fix pages that were scanned upside down or sideways.'],
      can: ['Drag and drop pages to reorder them', 'Rotate, duplicate and delete pages', 'Add pages from other PDF files', 'See every page as a thumbnail before you save'],
      cannot: ['Change the content of a page (use Edit PDF)', 'Handle files that are too large for the memory of your device'],
      compare: ['Desktop suites offer page organisers, usually in the paid version. Here the same drag-and-drop works in any browser, and the pages are copied without losing quality.'],
      choose: ['For one quick job, the single tools are faster: <a href="/delete-pdf-pages/">Delete Pages</a>, <a href="/extract-pdf-pages/">Extract Pages</a>, <a href="/rotate-pdf/">Rotate PDF</a> or <a href="/merge-pdf/">Merge PDF</a>. Organize PDF does all of them at once.'],
      tips: ['Zoom out to see more thumbnails when you move pages in a long file.', 'Delete blank pages from scans to make the file smaller.', 'Save under a new name and check the order before you send it.'],
      faq: [['Can I combine reordering and rotating in one go?', 'Yes. Every change you make is kept until you download the file.'], ['Is the quality reduced?', 'No. Pages are copied as they are; nothing is re-printed or compressed.']],
    },
    'extract-pdf-pages': {
      uses: ['Send only the signed page of a contract.', 'Keep one chapter of an e-book or a course for revision.', 'Pull an invoice out of a monthly statement that contains many.'],
      can: ['Select pages by clicking their thumbnails', 'Save them as one new PDF or as separate files in a ZIP', 'Keep the original quality, links and text'],
      cannot: ['Extract a part of a page (use Crop PDF for that)', 'Extract text only (use PDF to Text)'],
      compare: ['Printing to PDF can also save selected pages, but it re-prints them and may lose links or text quality. Extracting copies the original pages exactly.'],
      choose: ['<b>Extract Pages</b> keeps the pages you click. <a href="/delete-pdf-pages/">Delete Pages</a> does the opposite: it removes the pages you click and keeps the rest. To cut the whole file into parts, use <a href="/split-pdf/">Split PDF</a>.'],
      tips: ['Choose “separate files” when each page must go to a different person.', 'Rename the result so you know which pages it contains.', 'The original file is not changed.'],
      faq: [['Does the original PDF change?', 'No. A new file is created with the pages you selected; your original stays as it was.'], ['Can I extract pages on my phone?', 'Yes. Tap the pages you want, then download the new PDF.']],
    },
    'delete-pdf-pages': {
      uses: ['Remove blank pages from a scan.', 'Take out pages with personal details before sharing a document.', 'Shorten a report by removing appendices or old pages.'],
      can: ['Remove any number of pages by clicking their thumbnails', 'Keep the other pages exactly as they were', 'Work on documents with hundreds of pages'],
      cannot: ['Remove part of a page (use Crop PDF, or white-out in Edit PDF)', 'Undo after download: keep your original file'],
      compare: ['Many desktop readers can only delete pages in their paid version. Here it is free, and the remaining pages are copied without any loss.'],
      choose: ['<b>Delete Pages</b> removes the pages you click. If you need only a few pages from a long file, <a href="/extract-pdf-pages/">Extract Pages</a> is quicker. To reorder or rotate at the same time, use <a href="/organize-pdf/">Organize PDF</a>.'],
      tips: ['Check the thumbnails carefully: pages marked in red will be removed.', 'For personal data, deleting the page is safer than hiding it.', 'Save the result under a new name.'],
      faq: [['Is the deleted page really gone from the file?', 'Yes. The new PDF is built only from the pages you keep.'], ['Can I delete pages from a PDF on my phone?', 'Yes. Tap the pages to remove, then download the new file.']],
    },
    'rotate-pdf': {
      uses: ['Fix pages that were scanned sideways or upside down.', 'Turn landscape tables so they read correctly on screen.', 'Correct a photo of a document taken in the wrong orientation.'],
      can: ['Rotate single pages by clicking them', 'Rotate all pages at once', 'Save the rotation permanently in the file'],
      cannot: ['Straighten a slightly tilted scan (only 90° steps)', 'Rotate only part of a page'],
      compare: ['The rotate button in most PDF viewers only changes how the page is shown on your screen. This tool saves the new orientation in the file, so it stays fixed for everyone.'],
      choose: ['To rotate and also reorder or delete pages, use <a href="/organize-pdf/">Organize PDF</a>.'],
      tips: ['Click a page several times to turn it 180° or 270°.', 'Check the thumbnails before you download.', 'Rotation does not change quality.'],
      faq: [['Will the pages stay rotated when I send the file?', 'Yes. The rotation is saved in the PDF, not just on your screen.'], ['Does rotating reduce quality?', 'No. Only the page orientation is changed.']],
    },
    'crop-pdf': {
      uses: ['Remove wide white margins so pages are easier to read on a phone.', 'Cut away scanner edges or black borders.', 'Trim printer marks from a design file.'],
      can: ['Remove a margin from each side, in millimetres', 'Apply the same crop to every page', 'Keep text and images sharp'],
      cannot: ['Crop each page differently', 'Delete the hidden content outside the crop: it is no longer shown, but it may still be in the file'],
      compare: ['Image editors can crop a page, but they turn it into a picture. Cropping here keeps the PDF as a PDF, with selectable text.'],
      choose: ['To make the file smaller rather than the pages, use <a href="/compress-pdf/">Compress PDF</a>.'],
      tips: ['Start with small values (5–10 mm) and check the preview.', 'If you need to hide private information, do not rely on cropping: delete the page or use white-out.'],
      faq: [['Is the cropped part deleted?', 'It is hidden from view and from printing. If it contains private information, use white-out in Edit PDF or remove the page instead.'], ['Can I crop only one page?', 'Not yet: the margins apply to all pages. Extract the page first, crop it, then merge it back.']],
    },
    'pdf-to-jpg': {
      uses: ['Share a page on WhatsApp, Instagram or Facebook, which do not show PDFs nicely.', 'Put a page of a PDF into a presentation or a website.', 'Send a single page as a picture that opens on any phone.'],
      can: ['Turn every page into a JPG image', 'Choose 96, 150 or 300 dpi', 'Download all images in one ZIP file'],
      cannot: ['Keep the text selectable (images are pictures)', 'Make transparent backgrounds (JPG does not support transparency)'],
      compare: ['Taking screenshots works for one page, but the quality depends on your screen. This tool renders each page at the resolution you choose, so text stays sharp even when printed.'],
      choose: ['<b>JPG</b> gives smaller files and is perfect for photos and sharing. <a href="/pdf-to-png/">PDF to PNG</a> gives larger but lossless images, better for text, diagrams and screenshots.'],
      tips: ['Use 150 dpi for phones and social media, 300 dpi for printing.', 'To send just one page, extract it first, then convert it.', 'Large documents at 300 dpi make big ZIP files: use 150 dpi if you do not need print quality.'],
      faq: [['What resolution should I choose?', '150 dpi is right for screens and messaging apps. Choose 300 dpi if the image will be printed.'], ['Can I convert only some pages?', 'Use Extract Pages first to keep the pages you want, then convert that file.']],
    },
    'pdf-to-png': {
      uses: ['Get sharp images of diagrams, charts or text for a slide or a document.', 'Add a page to a design or video project without compression artefacts.', 'Keep a lossless picture of a page for archiving.'],
      can: ['Export every page as a lossless PNG', 'Choose 96, 150 or 300 dpi', 'Download all images in a ZIP file'],
      cannot: ['Keep the text selectable', 'Make small files from photo-heavy pages (use JPG for that)'],
      compare: ['Screenshots are limited to your screen resolution. Exporting here renders each page at the size you choose, with no lossy compression.'],
      choose: ['<b>PNG</b> is lossless: best for text, line drawings and screenshots. <a href="/pdf-to-jpg/">PDF to JPG</a> makes much smaller files and is better for photos and sharing on social apps.'],
      tips: ['Use PNG for anything with small text; JPG can blur it slightly.', 'Choose 150 dpi for screens and 300 dpi for print.'],
      faq: [['Why is the PNG file bigger than the JPG?', 'PNG keeps every pixel exactly, without lossy compression, so files are larger, especially for photos.'], ['Is the background transparent?', 'No, pages keep their white background, as in the PDF.']],
    },
    'pdf-to-excel': {
      uses: [
        '<b>Invoices:</b> copy the line items (description, quantity, unit price, total) into a spreadsheet to check them or import them into your accounting.',
        '<b>Bank statements:</b> turn a digital statement into rows of dates, descriptions and amounts, then sort, filter and total your expenses.',
        '<b>Report tables:</b> reuse figures from annual reports, price lists or research papers without retyping a single number.',
      ],
      can: [
        'Rebuild tables in an .xlsx file: one row per line of text, columns detected from text positions',
        'Turn numbers into real values: 1,250.50 and 1.250,50, (75.00) as a negative number, 12.8% as a percentage',
        'Put each page on its own sheet, or everything on one sheet',
        'Size the columns to fit their content',
      ],
      cannot: [
        'Read scanned PDFs directly: the pages are pictures. Use <a href="/ocr-pdf/">OCR PDF</a> first, then convert the result',
        'Recreate merged cells: a value that spans several columns lands in a single cell',
        'Separate columns that sit very close together: with little space between them, their values can end up in one cell',
        'Keep a cell that wraps onto two lines in one cell: each line of text becomes its own row',
        'Keep formulas, colours or borders: you get the values only',
        'Open password-protected PDFs: remove the password first with <a href="/unlock-pdf/">Unlock PDF</a> (you need to know it)',
      ],
      compare: [
        'Copying and pasting a table from a PDF usually puts everything in one column. The converter places each value in its own cell, ready for formulas.',
        'Desktop converters with built-in OCR handle scans in one step. Here it takes two (<a href="/ocr-pdf/">OCR PDF</a>, then PDF to Excel), but confidential files such as bank statements never leave your device.',
      ],
      choose: ['Need the text and layout rather than the tables? Use <a href="/pdf-to-word/">PDF to Word</a>. Scanned document? Make it readable with <a href="/ocr-pdf/">OCR PDF</a> first. To turn your edited spreadsheet back into a PDF, use <a href="/excel-to-pdf/">Excel to PDF</a>, then <a href="/compress-pdf/">Compress PDF</a> if the file is too big to email.'],
      tips: [
        'Choose “Everything in one sheet” for statements that run over several pages: it is easier to sort and filter.',
        'Check totals after converting, especially when the table had merged cells, wrapped text or narrow gaps between columns.',
        'If you cannot select any text in the PDF, it is a scan: run <a href="/ocr-pdf/">OCR PDF</a> first.',
      ],
      faq: [
        ['Is there a file size limit?', 'There is no size limit in the tool. The conversion uses your device\'s memory, so very large PDFs (hundreds of pages) can take a while, especially on a phone.'],
        ['Does it work on mobile?', 'Yes. It runs in recent mobile browsers such as Chrome and Safari: choose the PDF from your phone, convert, and the .xlsx is saved to your downloads.'],
      ],
    },
    'pdf-to-pptx': {
      uses: ['Present a PDF report in a meeting using PowerPoint or Google Slides.', 'Add your own slides before or after a PDF document.', 'Reuse pages of a brochure in a presentation.'],
      can: ['Make one slide per page, in .pptx format', 'Choose the image quality (compact, high or very high)', 'Keep the exact look of every page'],
      cannot: ['Make the text on the slides editable: each page is placed as a picture', 'Rebuild animations or speaker notes'],
      compare: ['Some converters try to rebuild text boxes, which often moves things around. Here each slide looks exactly like the PDF page; you can add your own text boxes on top.'],
      choose: ['To edit the text itself, convert to Word with <a href="/pdf-to-word/">PDF to Word</a>. To go the other way, use <a href="/pptx-to-pdf/">PowerPoint to PDF</a>.'],
      tips: ['Use “High” for normal screens and “Very high” for large projectors.', 'Delete pages you do not need before converting to keep the presentation short.'],
      faq: [['Can I edit the text in the slides?', 'Not directly: each slide shows the page as a picture. You can add new text boxes on top in PowerPoint.'], ['Does it open in Google Slides and Keynote?', 'Yes, the .pptx file opens in PowerPoint, Google Slides, Keynote and LibreOffice Impress.']],
    },
    'pdf-to-html': {
      uses: ['Publish a document on a website so it can be read without downloading a PDF.', 'Make a PDF readable on phones with text that adapts to the screen.', 'Let search engines index the text of a document.'],
      can: ['Keep the look of the PDF with page images and selectable text', 'Or make a clean, reflowing text page for phones', 'Produce a single file you can open in any browser'],
      cannot: ['Rebuild complex layouts as editable web design', 'Keep interactive PDF forms working'],
      compare: ['Embedding a PDF in a website forces visitors to open a viewer. An HTML page loads like any other page and works better on phones.'],
      choose: ['For an e-book that reflows on e-readers, use <a href="/pdf-to-epub/">PDF to EPUB</a>. To turn a web page back into a PDF, use <a href="/html-to-pdf/">HTML to PDF</a>.'],
      tips: ['Choose “Reflowing text” for long articles that people will read on phones.', 'Choose “Same as PDF” when the layout matters, such as brochures.'],
      faq: [['Can I upload the HTML file to my website?', 'Yes. The result is a normal HTML file you can host anywhere.'], ['Is the text searchable?', 'Yes, in both modes the text is real text, not an image.']],
    },
    'pdf-to-epub': {
      uses: ['Read a long PDF comfortably on a Kindle, Kobo or phone.', 'Turn course notes or reports into an e-book with adjustable text size.'],
      can: ['Rebuild the text into paragraphs that reflow on any screen', 'Keep scanned pages as images', 'Create a standard .epub file'],
      cannot: ['Keep the exact layout of magazines or brochures', 'Read text from scanned pages (no OCR yet)'],
      compare: ['Reading a PDF on a small screen means zooming and scrolling sideways. An EPUB adapts the text to the screen, like a normal e-book.'],
      choose: ['To read the document in a browser instead, use <a href="/pdf-to-html/">PDF to HTML</a>. For the opposite conversion, use <a href="/epub-to-pdf/">EPUB to PDF</a>.'],
      tips: ['Works best with text documents such as novels, reports and notes.', 'For Kindle, send the EPUB with “Send to Kindle”.'],
      faq: [['Does it work with Kindle?', 'Yes. Current Kindle apps and devices accept EPUB files through “Send to Kindle”.'], ['Will images be kept?', 'Yes, images and scanned pages are included.']],
    },
    'pdf-to-text': {
      uses: ['Copy all the text of a document to quote, translate or summarise it.', 'Feed the text of a PDF to another program or an AI tool.', 'Search a long document quickly in a plain text editor.'],
      can: ['Extract all the text into a .txt file', 'Keep the reading order of lines', 'Handle any language, including right-to-left scripts'],
      cannot: ['Keep formatting, tables or images (use PDF to Word for that)', 'Read scanned pages (no OCR yet)'],
      compare: ['Selecting text in a PDF reader and copying it often breaks lines and columns. Extracting gives you the whole document in one clean file.'],
      choose: ['To keep headings, bold text and tables, use <a href="/pdf-to-word/">PDF to Word</a>. For tables only, use <a href="/pdf-to-excel/">PDF to Excel</a>.'],
      tips: ['If the result is empty, the PDF is probably a scan.', 'Open the .txt file in any editor, including Notepad and TextEdit.'],
      faq: [['Why is my text file empty?', 'The PDF is most likely a scanned image. Its pages are pictures, so there is no text to extract yet.'], ['Which encoding is used?', 'UTF-8, so every language and symbol is kept.']],
    },
    'word-to-pdf': {
      uses: ['Send a CV or a cover letter that looks the same on every computer.', 'Share a contract or a report that should not be changed by accident.', 'Convert a .docx on a phone or a computer without Microsoft Word.'],
      can: ['Keep headings, paragraphs, lists, tables and images', 'Convert .docx files without Word installed', 'Work on phones and tablets'],
      cannot: ['Open old .doc files (save them as .docx first)', 'Always reproduce rare fonts or complex layouts exactly (text boxes, columns)'],
      compare: ['Word can save as PDF if you have it installed. This tool is for when you do not: on a borrowed computer, a phone or a Chromebook.'],
      choose: ['To go the other way, use <a href="/pdf-to-word/">PDF to Word</a>. For spreadsheets or slides, use <a href="/excel-to-pdf/">Excel to PDF</a> or <a href="/pptx-to-pdf/">PowerPoint to PDF</a>.'],
      tips: ['Check the PDF before sending it, especially if the document uses special fonts.', 'Merge several converted documents with Merge PDF if you need one file.'],
      faq: [['Can I convert .doc files?', 'Only .docx is supported. Open the .doc in Word, Google Docs or LibreOffice and save it as .docx first.'], ['Will my fonts be kept?', 'Common fonts are kept. Rare fonts may be replaced by a similar one.']],
    },
    'jpg-to-pdf': {
      uses: ['Turn photos of documents taken with your phone into one PDF.', 'Send scanned receipts or IDs as a single file.', 'Combine several pictures into a PDF for an application form.'],
      can: ['Combine many images into one PDF, in the order you choose', 'Use A4, US Letter or the size of the image', 'Set orientation and margins'],
      cannot: ['Make the text in photos searchable (no OCR yet)', 'Straighten or crop photos automatically'],
      compare: ['Phone scanner apps can do this too, but many add a watermark or ask for a subscription. Here it is free, with no watermark, in your browser.'],
      choose: ['<b>JPG to PDF</b> is made for photos. For PNG, WebP or GIF images such as screenshots, use <a href="/png-to-pdf/">PNG to PDF</a> (both accept every image type). To turn a PDF back into pictures, use <a href="/pdf-to-jpg/">PDF to JPG</a>.'],
      tips: ['Take photos in good light and from straight above.', 'Choose A4 for documents that will be printed, “Same as image” for photo albums.', 'If the PDF is too big to send, compress it with Compress PDF.'],
      faq: [['How do I convert photos to PDF on my phone?', 'Open this page in your phone browser, tap Choose files, pick your photos and download the PDF.'], ['Is there a limit on the number of images?', 'No fixed limit; very many large photos depend on the memory of your device.']],
    },
    'png-to-pdf': {
      uses: ['Turn screenshots into a PDF to document a bug or a procedure.', 'Combine diagrams or charts into one file.', 'Convert WebP or GIF images downloaded from the web into a PDF.'],
      can: ['Accept PNG, WebP, GIF and JPG images', 'Combine them in the order you choose', 'Keep PNG images lossless'],
      cannot: ['Keep GIF animation (only the first frame is used)', 'Make the text in images searchable'],
      compare: ['Printing images to PDF one by one is slow. Here you add all the images at once and get one file.'],
      choose: ['<b>PNG to PDF</b> suits screenshots and graphics. For phone photos, <a href="/jpg-to-pdf/">JPG to PDF</a> is the usual choice; both tools accept every image type.'],
      tips: ['Use “Same as image” page size for screenshots, so nothing is shrunk.', 'Rename your files with numbers to add them in the right order.'],
      faq: [['Are transparent areas kept?', 'Transparent areas appear on the white page of the PDF.'], ['Does it work with WebP?', 'Yes, WebP images are converted too.']],
    },
    'excel-to-pdf': {
      uses: ['Send a quote, an invoice or a timetable that nobody can change by accident.', 'Print a spreadsheet with all its sheets in one file.', 'Share a table with people who do not have Excel.'],
      can: ['Convert .xlsx, .xls, .ods and .csv files', 'Add every sheet to the PDF', 'Switch wide sheets to landscape automatically'],
      cannot: ['Keep charts and images from the spreadsheet', 'Apply Excel print areas and page breaks exactly'],
      compare: ['Excel can export to PDF if you have it. This tool works without Excel, for example on a phone or a Chromebook.'],
      choose: ['To turn a PDF table back into a spreadsheet, use <a href="/pdf-to-excel/">PDF to Excel</a>.'],
      tips: ['Delete empty rows and columns first to avoid blank pages.', 'Very wide tables are easier to read if you split them into several sheets.'],
      faq: [['Can I convert a CSV file?', 'Yes, .csv files are supported along with .xlsx, .xls and .ods.'], ['Are formulas kept?', 'The PDF shows the values of the cells, as on a printed page.']],
    },
    'pptx-to-pdf': {
      uses: ['Send slides to people who do not have PowerPoint.', 'Print handouts of a presentation.', 'Upload a presentation to a website or a learning platform that only accepts PDF.'],
      can: ['Make one PDF page per slide, at the size of the presentation', 'Keep text, shapes and images', 'Convert without PowerPoint installed'],
      cannot: ['Keep animations, transitions or videos', 'Reproduce every effect exactly (shadows, 3D, rare fonts)'],
      compare: ['PowerPoint and Google Slides can export to PDF when you have them. This tool works directly in the browser on any device.'],
      choose: ['For the opposite conversion, use <a href="/pdf-to-pptx/">PDF to PowerPoint</a>.'],
      tips: ['Check slides with special effects in the PDF before sending.', 'Compress the PDF afterwards if it is too big for email.'],
      faq: [['Are speaker notes included?', 'No, only the slides are converted.'], ['Can I convert .ppt files?', 'Only .pptx is supported. Save older .ppt files as .pptx first.']],
    },
    'html-to-pdf': {
      uses: ['Save an HTML receipt, newsletter or report as a PDF.', 'Archive a web page you saved to your computer.', 'Turn an HTML export from another program into a printable document.'],
      can: ['Lay out an .html file on A4 pages', 'Keep text, headings and tables', 'Show images that are online links or embedded in the file'],
      cannot: ['Convert a page from its web address (save the page as an .html file first)', 'Run scripts, so pages built by JavaScript may look empty'],
      compare: ['The browser “Print to PDF” works for pages that are open online. This tool is for HTML files you already have on your device.'],
      choose: ['For the opposite conversion, use <a href="/pdf-to-html/">PDF to HTML</a>.'],
      tips: ['Images saved in a separate folder next to the file cannot be read: only online or embedded images appear.', 'Simple pages give the cleanest PDFs.'],
      faq: [['Can I enter a website URL?', 'No. Save the page as an .html file in your browser first, then convert that file.'], ['Why is part of the page missing?', 'Content created by JavaScript is not run during conversion.']],
    },
    'epub-to-pdf': {
      uses: ['Print a chapter or a whole e-book.', 'Read an e-book on a device that opens PDFs but not EPUBs.', 'Share a book excerpt as a PDF.'],
      can: ['Convert DRM-free .epub files', 'Start every chapter on a new page', 'Include images'],
      cannot: ['Open e-books protected by DRM (bought from some stores)', 'Keep the exact look of fixed-layout e-books'],
      compare: ['E-book apps can rarely export to PDF. This tool does it in the browser, without installing an e-book manager.'],
      choose: ['For the opposite conversion, use <a href="/pdf-to-epub/">PDF to EPUB</a>.'],
      tips: ['Delete the pages you do not need afterwards with Delete Pages.', 'Compress the PDF if the book contains many images.'],
      faq: [['Why can’t my e-book be converted?', 'It is probably protected by DRM. Only DRM-free EPUB files can be opened.'], ['Is the table of contents kept?', 'Chapters are kept in order, each starting on a new page.']],
    },
  });
  Object.assign(MORE, {
    'compress-image': {
      uses: ['Send photos by email or WhatsApp without hitting size limits.', 'Upload a photo or a scan to a form that accepts only 100 KB, 200 KB or 1 MB.', 'Make the images of a website or a blog load faster.'],
      can: ['Compress many images at once and download them in a ZIP', 'Resize to 2560, 1920, 1280 or 800 px', 'Keep transparency by saving as WebP'],
      cannot: ['Guarantee an exact size in KB (try a smaller quality or size if needed)', 'Keep GIF animations (only the first frame is kept)', 'Keep photo metadata such as location and camera details (they are removed, which is good for privacy)'],
      compare: ['Photo editors give full control but take time to open and learn. For quickly making pictures smaller, a browser tab is faster, and the photos stay on your device.'],
      choose: ['For a PDF, use <a href="/compress-pdf/">Compress PDF</a>. To put images into one document, use <a href="/jpg-to-pdf/">JPG to PDF</a>.'],
      tips: ['For forms with a KB limit, choose “Smallest” and 1280 or 800 px.', 'Keep your originals: compressed copies are for sharing.', 'WebP gives the smallest files for websites; JPG opens everywhere.'],
      faq: [['Are my photos uploaded?', 'No. They are compressed by your browser, on your device.'], ['Can I compress images on my phone?', 'Yes, choose photos from your gallery in the mobile browser.']],
    },
    'compress-video': {
      uses: ['Send a video on WhatsApp, Messenger or by email when it is too big.', 'Upload a video to a form, a school platform or a website with a size limit.', 'Save space on your phone or in the cloud.'],
      can: ['Reduce resolution to 1080p, 720p or 480p', 'Choose the quality (bitrate)', 'Keep the sound', 'Work without uploading the video'],
      cannot: ['Compress faster than real time (a 10-minute video takes about 10 minutes)', 'Open every format: the browser must be able to play the file (MP4 and WebM work everywhere; MOV works in Safari and most Chrome versions)', 'Trim or cut the video'],
      compare: ['Desktop converters are faster on long videos, but they need an installation and some add watermarks. Online video services usually upload your file. Here the video stays on your device and nothing is added to it.'],
      choose: ['For photos, use <a href="/compress-image/">Compress Image</a>. For documents, use <a href="/compress-pdf/">Compress PDF</a> or <a href="/compress-office/">Compress Word &amp; PowerPoint</a>.'],
      tips: ['720p with “Recommended” is a good default for phones and messaging apps.', 'Plug in your laptop for long videos and keep the tab visible.', 'If the result is not smaller, choose a lower quality or resolution.'],
      faq: [['Is there a watermark?', 'No, never.'], ['Can I compress a video on my phone?', 'Yes, in a recent mobile browser. Keep the screen on until it finishes.'], ['What is the maximum size?', 'There is no fixed limit, but very long videos take as long as their duration and need a device with enough memory.']],
    },
    'compress-office': {
      uses: ['Email a PowerPoint presentation full of photos.', 'Upload a Word report or thesis to a platform with a size limit.', 'Make a file lighter before sharing it in a chat or a cloud folder.'],
      can: ['Resize and recompress the JPG and PNG pictures inside the file', 'Pack the file with the strongest ZIP compression', 'Keep text, tables, slides and formatting exactly as they are'],
      cannot: ['Compress videos or audio embedded in presentations', 'Open old .doc, .ppt or .xls files, or password-protected files', 'Shrink files that contain almost no pictures'],
      compare: ['Office can compress pictures too, but the option is hidden in menus and only works if you have Office installed. Here it takes one click in any browser, without uploading the file.'],
      choose: ['To make a PDF smaller, use <a href="/compress-pdf/">Compress PDF</a>. To send a document that should look the same everywhere, convert it with <a href="/word-to-pdf/">Word to PDF</a> or <a href="/pptx-to-pdf/">PowerPoint to PDF</a>.'],
      tips: ['“Recommended” keeps pictures sharp on screen and when printed at normal size.', 'Keep the original file if you may need full-resolution photos later.', 'For presentations with videos, remove or link the videos to save the most space.'],
      faq: [['Will the formatting change?', 'No. Only the pictures are made smaller; everything else in the file stays the same.'], ['Does it work with Google Docs or LibreOffice files?', 'Yes, if you export them as .docx, .pptx or .xlsx.']],
    },
  });
  MORE['split-pdf'].choose = ['<b>Split PDF</b> cuts the whole file into parts. To keep only some pages, use <a href="/extract-pdf-pages/">Extract Pages</a>; to remove some pages, use <a href="/delete-pdf-pages/">Delete Pages</a>.'];
  MORE['merge-pdf'].choose = ['To merge and also remove, rotate or reorder single pages, use <a href="/organize-pdf/">Organize PDF</a>. To combine photos rather than PDFs, use <a href="/jpg-to-pdf/">JPG to PDF</a>.'];
  MORE['compress-pdf'].choose = ['To cut white margins instead of reducing the file size, use <a href="/crop-pdf/">Crop PDF</a>. To remove pages you do not need (which also makes the file smaller), use <a href="/delete-pdf-pages/">Delete Pages</a>.'];
  MORE['pdf-to-word'].choose = ['For tables and numbers, <a href="/pdf-to-excel/">PDF to Excel</a> gives better results. For plain text only, use <a href="/pdf-to-text/">PDF to Text</a>. To fix a few words without converting, use <a href="/edit-pdf/">Edit PDF</a>.'];
  MORE['edit-pdf'].choose = ['To only add a signature, <a href="/sign-pdf/">Sign PDF</a> is quicker. To highlight and comment without changing the text, use <a href="/annotate-pdf/">Annotate PDF</a>.'];
  MORE['sign-pdf'].choose = ['To also change text or fill in blanks, use <a href="/edit-pdf/">Edit PDF</a>, which includes the signature tool.'];
  // tools added in December 2026: security, image, video and OCR
  Object.assign(TXT, {
    'protect-pdf': {
      title: 'Protect PDF with a Password – Free & Private | AI PDF Guru',
      meta: 'Add a password to a PDF online for free with AES-256 encryption. Only people with the password can open it. No upload, no sign-up, works on any device.',
      intro: ['Lock a PDF with a password before you send it by email or store it in the cloud. Type a password twice and download the protected copy: anyone who opens it must enter the password first.',
        'The file is encrypted with AES-256 inside your browser. It is never uploaded, so nobody else sees the document or the password.'],
      points: ['Strong AES-256 encryption', 'Works in every PDF reader', 'Your original file is not changed', 'No upload, no account'],
      faq: [['What happens if I forget the password?', 'The file cannot be opened without it, and we cannot recover it because we never see it. Keep the password somewhere safe.'],
        ['Will the PDF open on phones and in Adobe Reader?', 'Yes. AES-256 password protection is a PDF standard supported by Acrobat, Preview, Chrome, Edge and mobile readers.']],
    },
    'unlock-pdf': {
      title: 'Unlock PDF – Remove a PDF Password Online Free | AI PDF Guru',
      meta: 'Remove the password and the printing or copying restrictions from a PDF you are allowed to open. Free, in your browser, without uploading the file.',
      intro: ['Tired of typing the password every time you open a statement or a payslip? Enter it once and download a copy that opens directly. Restrictions on printing, copying and editing are removed too.',
        'You need to know the password: the tool does not guess or crack it. The file is decrypted on your device and never uploaded.'],
      points: ['Removes the open password', 'Removes printing, copying and editing restrictions', 'Keeps text, links and quality', 'No upload'],
      faq: [['Can you unlock a PDF if I lost the password?', 'No. The tool only removes a password you know. Ask the sender for the password or for an unprotected copy.'],
        ['Is it legal to unlock a PDF?', 'Removing the password from your own documents, or from files you are allowed to open, is fine. Do not use it to get around restrictions on documents you have no right to use.']],
    },
    'redact-pdf': {
      title: 'Redact PDF Online Free – Black Out Text for Good | AI PDF Guru',
      meta: 'Redact a PDF for free: black out names, account numbers and photos so they are permanently removed, not just covered. Search and redact every match. No upload.',
      intro: ['Before you share a contract, a court document or a bank statement, hide what others must not see. Draw boxes over private areas, or type a word and mark every place it appears.',
        'A black rectangle drawn in an ordinary editor can often be removed, and the text underneath copied. Here the text, images and drawings under each box are deleted from the file itself. Everything happens in your browser.'],
      points: ['Permanently removes text, images and drawings', 'Search and redact every match at once', 'Draw boxes with mouse or finger', 'No upload'],
      faq: [['Can the redacted text be recovered?', 'No. The content under the boxes is deleted from the PDF, and unused data is cleaned out when the file is saved.'],
        ['Does it work on scanned PDFs?', 'Yes, with boxes you draw: the pixels under each box are removed. Searching for words only works on PDFs that contain real text.']],
    },
    'flatten-pdf': {
      title: 'Flatten PDF Online Free – Lock Forms & Comments | AI PDF Guru',
      meta: 'Flatten a PDF for free: turn filled-in form fields, comments and signatures into normal page content that cannot be changed. In your browser, no upload.',
      intro: ['After you fill in a form or sign a document, the answers usually stay editable: anyone can click a field and change it. Flattening merges form fields and annotations into the page, so the document looks the same but can no longer be altered.',
        'Choose what to flatten — form fields, comments and drawings, or both — and download the new PDF. The file is processed on your device.'],
      points: ['Locks filled-in form fields', 'Merges comments, stamps and signatures into the page', 'Same look, text stays selectable', 'No upload'],
      faq: [['Why flatten a PDF?', 'So that answers, signatures and comments cannot be moved or changed, and so they show up the same in every viewer and when printed.'],
        ['Can I undo flattening?', 'Not in the new file. Keep your original if you may need to change the answers later.']],
    },
    'grayscale-pdf': {
      title: 'Grayscale PDF – Convert a PDF to Black and White | AI PDF Guru',
      meta: 'Convert a colour PDF to grayscale (black and white) for free, to save colour ink or meet print requirements. In your browser, without uploading the file.',
      intro: ['Some printers, schools and offices ask for black-and-white documents, and printing in grayscale saves expensive colour ink. This tool turns every page of a PDF into shades of grey.',
        'Choose a quality, and the pages are converted on your device. The PDF is never uploaded.'],
      points: ['Every page in shades of grey', 'Three quality levels', 'Same page size and layout', 'No upload'],
      faq: [['Will the text stay selectable?', 'No. Pages are converted to grey images, so text can no longer be selected or searched. Keep the original for that.'],
        ['Which quality should I choose?', '“Recommended” (150 dpi) is fine for screens and normal printing. Choose “High” for documents with very small text.']],
    },
    'ocr-pdf': {
      title: 'OCR PDF Online Free – Make Scanned PDFs Searchable | AI PDF Guru',
      meta: 'Free OCR for scanned PDFs: recognise the text in 23 languages and get a searchable PDF or a text file. Runs in your browser, so your scans are not uploaded.',
      intro: ['A scanned PDF is a set of pictures: you cannot search it, select a sentence or copy a number. OCR (optical character recognition) reads the letters on each page and adds an invisible text layer, so the PDF looks the same but becomes searchable.',
        'Choose the language of the document and get a searchable PDF or a plain text file. Recognition runs in your browser: the scan is never uploaded.'],
      points: ['23 languages, including Arabic, Chinese, Hindi and Russian', 'Searchable PDF that looks like the original', 'Or a plain .txt file', 'No upload'],
      faq: [['How accurate is the OCR?', 'Clean, straight scans at normal size are recognised very well. Blurry photos, handwriting and unusual fonts give more mistakes.'],
        ['Can I then convert the PDF to Word or Excel?', 'Yes. After OCR, the text exists in the file, so PDF to Word, PDF to Excel and PDF to Text can use it.']],
    },
    'convert-image': {
      title: 'Convert Image to JPG, PNG or WebP Online Free | AI PDF Guru',
      meta: 'Convert images between JPG, PNG and WebP for free: WebP to JPG, PNG to JPG, JPG to PNG and more. Many images at once, in your browser, without upload.',
      intro: ['Got a WebP picture that will not open, or a PNG that is too heavy to send? Change the format of one image or a hundred: choose JPG, PNG or WebP and download the converted files.',
        'Images are converted by your browser, so your photos never leave your device.'],
      points: ['WebP to JPG, PNG to JPG, JPG to PNG and more', 'Many images at once, in a ZIP', 'Choose the quality', 'No upload'],
      faq: [['How do I convert WebP to JPG?', 'Add the WebP images, choose “JPG” and click the button. You get JPG files that open everywhere.'],
        ['Can I convert HEIC photos from my iPhone?', 'Yes in Safari, which can open HEIC. In other browsers, set the iPhone camera to “Most Compatible” to take JPG photos instead.']],
    },
    'resize-image': {
      title: 'Resize Image Online Free – Change Size in Pixels | AI PDF Guru',
      meta: 'Resize JPG, PNG and WebP images for free: by percentage, by width or to an exact size such as 1080×1080. Many images at once, without upload.',
      intro: ['Make a photo the right size for a profile picture, an online form, a website or a social media post. Resize by percentage, by width in pixels, or to an exact width and height.',
        'Proportions are kept unless you choose to stretch. The images are resized in your browser and never uploaded.'],
      points: ['Percentage, width or exact size', 'Fill and crop, fit inside or stretch', 'Many images at once', 'No upload'],
      faq: [['How do I make a square 1080×1080 picture for Instagram?', 'Choose “Exact width and height”, type 1080 and 1080, and keep “Fill and crop”: the edges are trimmed so the picture fills the square.'],
        ['Does resizing reduce the file size?', 'Yes, a smaller picture is a lighter file. To shrink it further without changing the size, use Compress Image.']],
    },
    'video-to-mp3': {
      title: 'Video to MP3 – Extract Audio from Video Online Free | AI PDF Guru',
      meta: 'Convert MP4, MOV or WebM video to MP3 or WAV for free. Extract the sound of a video in seconds, right in your browser — no upload and no watermark.',
      intro: ['Keep only the sound of a video: a song, a talk, a lesson or a voice message. Drop the video, choose MP3 or WAV and download the audio file.',
        'Extraction runs in your browser, much faster than real time, and the video is never uploaded.'],
      points: ['MP4, MOV and WebM accepted', 'MP3 at 128, 192 or 320 kbit/s, or WAV', 'Much faster than real time', 'No upload'],
      faq: [['Can I convert a YouTube video?', 'No. The tool works with video files on your device. Only use videos you have the right to use.'],
        ['Why does it say there is no sound?', 'The video has no sound track, or your browser cannot read its audio format. MP4 files with AAC sound work in every browser.']],
    },
    'video-to-gif': {
      title: 'Video to GIF – Make a GIF from a Video Online Free | AI PDF Guru',
      meta: 'Turn a part of an MP4, MOV or WebM video into an animated GIF for free. Choose the start, length, width and speed. In your browser, without upload.',
      intro: ['Make a GIF from a funny moment, a product demo or a short tutorial step. Choose where it starts, how long it lasts, its width and how smooth it is, and download the animated GIF.',
        'The frames are taken and encoded by your browser. Your video never leaves your device.'],
      points: ['Pick the start time from the video player', '3 to 15 seconds', 'Width 320, 480 or 640 px', 'No watermark, no upload'],
      faq: [['Why is my GIF so big?', 'GIF is an old format that stores every frame as a picture. Choose a shorter length, a smaller width or fewer frames per second.'],
        ['Does the GIF have sound?', 'No, the GIF format cannot hold sound. To keep the sound, use Video to MP3 or share the video itself.']],
    },
  });
  Object.assign(MORE, {
    'protect-pdf': {
      uses: ['Send a payslip, a contract or medical results by email.', 'Store tax documents or ID scans in a cloud folder.', 'Share a confidential report with a few people only.'],
      can: ['Encrypt the PDF with AES-256, the strongest PDF encryption', 'Ask for the password in every PDF reader', 'Keep pages, text and links exactly as they were'],
      cannot: ['Recover a forgotten password — nobody can', 'Stop someone who knows the password from sharing the file', 'Add different passwords for different people'],
      compare: ['Acrobat can add passwords, but only in the paid version. Office can protect a document before you export it, but not a PDF you received. Here it takes a few seconds in any browser, and the file and password stay on your device.'],
      choose: ['To remove a password, use <a href="/unlock-pdf/">Unlock PDF</a>. To hide only some parts of a document, use <a href="/redact-pdf/">Redact PDF</a>.'],
      tips: ['Use at least 8 characters, mixing words and numbers.', 'Send the password by another channel than the file (for example by text message).', 'Keep an unprotected copy in a safe place.'],
      faq: [['Is AES-256 secure?', 'Yes. With a good password, it cannot be broken in practice.']],
    },
    'unlock-pdf': {
      uses: ['Open bank statements or payslips without typing the password each time.', 'Print or copy text from a PDF whose author blocked it, when you are allowed to.', 'Merge, compress or edit a protected PDF with other tools.'],
      can: ['Remove the open password when you enter it', 'Remove printing, copying and editing restrictions', 'Keep the content, quality and links unchanged'],
      cannot: ['Guess, crack or recover a lost password', 'Unlock files protected by DRM systems or certificates'],
      compare: ['Desktop software and online services can also remove passwords; most online services require you to upload the document and its password. Here both stay on your device.'],
      choose: ['To add a password, use <a href="/protect-pdf/">Protect PDF</a>. After unlocking you can <a href="/merge-pdf/">merge</a>, <a href="/compress-pdf/">compress</a> or <a href="/edit-pdf/">edit</a> the file.'],
      tips: ['Bank statements often use your date of birth or customer number as the password — check the email that came with them.', 'Keep unlocked copies of sensitive files in a safe place.'],
      faq: [['Does unlocking change the content?', 'No. Only the encryption is removed; pages, text and images stay the same.']],
    },
    'redact-pdf': {
      uses: ['Hide names and addresses before publishing a document.', 'Remove account numbers from a bank statement you send to a landlord.', 'Black out confidential clauses before sharing a contract.', 'Remove faces or signatures from scanned pages.'],
      can: ['Delete the text, images and drawings under each box', 'Find a word or number and mark every match in the document', 'Work on scanned pages with boxes you draw'],
      cannot: ['Find words on scanned pages (draw boxes instead)', 'Guess what is sensitive for you — check every page', 'Undo redaction in the new file'],
      compare: ['Professional redaction is part of paid Acrobat. A black shape drawn in a basic editor can usually be removed and the text copied. Here the content is truly deleted, for free, without uploading the document.'],
      choose: ['To protect the whole file, use <a href="/protect-pdf/">Protect PDF</a>. To remove whole pages, use <a href="/delete-pdf-pages/">Delete Pages</a>.'],
      tips: ['Search for each version of a name or number (with and without spaces).', 'Check every page before downloading.', 'Try to select the text in the result: redacted areas contain nothing.'],
      faq: [['Are metadata and hidden data removed?', 'Unused data is cleaned out when the file is saved. Text outside the boxes, such as the document title, is kept.']],
    },
    'flatten-pdf': {
      uses: ['Send a filled-in form that nobody should change.', 'Lock a signature added as an annotation.', 'Make comments and stamps show up in every viewer and when printed.'],
      can: ['Turn form fields and their values into page content', 'Merge highlights, notes, stamps and drawings into the page', 'Keep the look of the document and its normal text'],
      cannot: ['Make a document impossible to edit with professional software', 'Bring back editable fields in the new file'],
      compare: ['Printing a PDF to a new PDF also flattens it, but it can lose quality and links. Flattening here only merges the fields and comments and leaves the rest untouched.'],
      choose: ['To also stop people from opening the file, use <a href="/protect-pdf/">Protect PDF</a>. To add a signature first, use <a href="/sign-pdf/">Sign PDF</a>.'],
      tips: ['Fill in and check the form before flattening.', 'Keep the original if you may need to correct an answer.'],
      faq: [['Will my signature still be visible?', 'Yes. It becomes part of the page and looks the same.']],
    },
    'grayscale-pdf': {
      uses: ['Print a colourful document on a black-and-white printer.', 'Save colour ink when printing presentations or course notes.', 'Meet a submission rule that asks for black-and-white files.'],
      can: ['Convert every page to shades of grey', 'Choose the quality (100, 150 or 220 dpi)', 'Keep the page size and layout'],
      cannot: ['Keep text selectable (pages become images)', 'Convert only some pages — extract them first'],
      compare: ['Printers have a “grayscale” option, but it does not change the file you send to others. This tool creates a real black-and-white PDF you can share.'],
      choose: ['To make a PDF smaller instead, use <a href="/compress-pdf/">Compress PDF</a>.'],
      tips: ['Check charts and maps: colours that were different may look alike in grey.', 'Use “High” for documents with small print.'],
      faq: [['Is the file smaller in grayscale?', 'Often yes, especially for documents with many photos.']],
    },
    'ocr-pdf': {
      uses: ['Search for a word in a scanned contract or book.', 'Copy text or numbers out of a scanned invoice.', 'Prepare a scanned document for PDF to Word or PDF to Excel.', 'Make scanned archives findable on your computer.'],
      can: ['Recognise printed text in 23 languages', 'Add an invisible text layer and keep the original look', 'Skip pages that already contain text', 'Save only the text as a .txt file'],
      cannot: ['Read handwriting reliably', 'Be perfect on blurry or skewed photos', 'Run as fast as desktop software on very long documents'],
      compare: ['Desktop OCR software is faster on hundreds of pages and costs money. Online OCR services upload your scans. Here it is free and the scans stay on your device; the first run only downloads the engine and the language.'],
      choose: ['After OCR, convert with <a href="/pdf-to-word/">PDF to Word</a> or <a href="/pdf-to-excel/">PDF to Excel</a>, or extract the text with <a href="/pdf-to-text/">PDF to Text</a>.'],
      tips: ['Scan at 300 dpi, in black and white or grey, for the best recognition.', 'Choose the right language, and add English for mixed documents.', 'Rotate sideways pages with Rotate PDF before OCR.'],
      faq: [['Is my scan uploaded for recognition?', 'No. The OCR engine runs in your browser, on your device.']],
    },
    'convert-image': {
      uses: ['Turn WebP pictures from websites into JPG that opens everywhere.', 'Change screenshots from PNG to JPG to make them lighter.', 'Make JPG photos into PNG for editing or transparency.'],
      can: ['Convert between JPG, PNG and WebP', 'Open GIF, BMP, AVIF and SVG images', 'Convert many images at once into a ZIP'],
      cannot: ['Open HEIC photos outside Safari', 'Keep GIF animation (the first frame is used)', 'Keep transparency in JPG (it becomes white)'],
      compare: ['Photo editors can export to other formats one picture at a time. Here you convert a whole batch in seconds, and the pictures stay on your device.'],
      choose: ['To make images lighter without changing the format, use <a href="/compress-image/">Compress Image</a>. To change their size, use <a href="/resize-image/">Resize Image</a>. To put them in a PDF, use <a href="/jpg-to-pdf/">JPG to PDF</a>.'],
      tips: ['JPG for photos, PNG for screenshots and logos, WebP for websites.', '“High” quality is visually identical for almost every photo.'],
      faq: [['Is the quality reduced?', 'Converting to PNG keeps every pixel. JPG and WebP use compression; at “High” or “Maximum” the difference is very hard to see.']],
    },
    'resize-image': {
      uses: ['Make a profile picture or an Instagram post at the right size.', 'Meet the pixel size asked by a visa, exam or job form.', 'Shrink large photos for a website or an email.'],
      can: ['Resize by percentage, by width, or to an exact width and height', 'Fill and crop, fit inside, or stretch', 'Resize many images at once'],
      cannot: ['Add detail when making a small picture bigger', 'Choose which part is kept when cropping (the centre is kept)'],
      compare: ['Phone galleries and photo editors resize one picture at a time and often hide the pixel settings. Here you set exact sizes for a whole batch, without uploading anything.'],
      choose: ['To reduce the file size in KB instead, use <a href="/compress-image/">Compress Image</a>. To change the format, use <a href="/convert-image/">Convert Image</a>.'],
      tips: ['Square 1080×1080 for Instagram posts, 1080×1920 for stories.', 'For forms, check if they ask for pixels or for KB — they are different limits.'],
      faq: [['Will my photos be distorted?', 'No, proportions are kept unless you choose “Stretch”.']],
    },
    'video-to-mp3': {
      uses: ['Keep the audio of a lecture or a talk to listen to later.', 'Save the music of a video you made.', 'Turn a video voice message into an audio file.'],
      can: ['Extract the sound of MP4, MOV and WebM videos', 'Save as MP3 (128, 192 or 320 kbit/s) or WAV', 'Work much faster than real time'],
      cannot: ['Download videos from YouTube or other sites', 'Read audio formats your browser does not support', 'Cut or trim the audio'],
      compare: ['Desktop converters do the same but need an installation; many online converters upload your video and add limits. Here it happens on your device, for free.'],
      choose: ['To make the video smaller instead, use <a href="/compress-video/">Compress Video</a>. To make an animation, use <a href="/video-to-gif/">Video to GIF</a>.'],
      tips: ['192 kbit/s is plenty for music; 128 kbit/s for speech.', 'Choose WAV if you will edit the audio afterwards.'],
      faq: [['How long does it take?', 'Usually a few seconds per minute of video.']],
    },
    'video-to-gif': {
      uses: ['Share a funny moment in a chat.', 'Show a short product demo or a software step in a document.', 'Make a looping animation for a website or a presentation.'],
      can: ['Pick the start time and the length (3–15 s)', 'Choose the width and the smoothness', 'Make a GIF without watermark'],
      cannot: ['Keep sound — GIFs are silent', 'Make long GIFs: they become very heavy', 'Add text captions'],
      compare: ['GIF makers often upload your video and add a logo. Here the GIF is built on your device, without any mark.'],
      choose: ['To keep the sound, use <a href="/video-to-mp3/">Video to MP3</a>. To make the whole video smaller, use <a href="/compress-video/">Compress Video</a>.'],
      tips: ['Pause the video at the right moment and press “Use current time”.', 'Start with 480 px and 12 fps, then go smaller if the file is too big.'],
      faq: [['Can I make a GIF on my phone?', 'Yes, in a recent mobile browser.']],
    },
  });
  Object.entries(MORE).forEach(([id, m]) => { if (TXT[id]) TXT[id].more = m; });

  // headings of the longer help sections (each language can give its own in /i18n/<code>.js → labels)
  const LABELS = {
    uses: 'When to use {name}', ability: 'What {name} can and can\'t do', can: 'It can', cannot: 'It can\'t',
    compare: '{name} online vs desktop software', tips: 'Tips for the best result', choose: 'Which tool should I choose?',
  };
  const tool = (t) => {
    const c = (window.I18n && I18n.tool(t.id)) || TXT[t.id] || {};
    const fill = (x) => x.replace(/\{name\}/g, t.name);
    const L = Object.fromEntries(Object.entries({ ...LABELS, ...((window.I18n && I18n.labels()) || {}), ...(c.labels || {}) }).map(([k, v]) => [k, fill(v)]));
    return {
      title: c.title || `${t.name} Online Free | ${SITE.name}`,
      meta: c.meta || t.desc,
      intro: c.intro || [t.desc],
      points: c.points || [],
      more: c.more || null,
      how: c.how || null,
      labels: L,
      faq: [...(c.faq || []), ...((c.more && c.more.faq) || []), ...common(t.name)],
    };
  };

  const legalMeta = (title) => ({ title: `${title} | ${SITE.name}`, meta: `${title} of ${SITE.name}, the free online PDF editor and converter that processes your files in your browser.` });

  const localHome = () => (window.I18n && I18n.home()) || home;
  return { SITE, get home() { return localHome(); }, tool, legalMeta };
})();
