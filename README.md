# Invoice Checker

Finds mistakes in Smart Invoice files before you send them to the Zambia Revenue Authority, and shows each correction before you download it.

**Live demo:** https://zra-smartx.vercel.app (choose "Try a sample with mistakes")

![The front page, with an example invoice corrected in red and green](docs/screenshot.png)

A Cavendish University student team project. It is not an official ZRA service.

## The problem

Small businesses often have invoices rejected over details: a date in the wrong format, a tax number (TPIN) with a digit missing, or a total that doesn't add up. The error messages rarely say what to fix.

## What it does

- Reads CSV, JSON and XML files
- Checks tax numbers, dates, VAT at 16%, totals, required fields and duplicate invoice numbers
- Corrects what it safely can and lists what needs a person
- Shows the file before and after, side by side
- Downloads corrected files as CSV, JSON or XML, with a report

Everything runs in the browser. Files are never uploaded.

## How it works

Built with React, TypeScript, Vite and Tailwind CSS.

| Path | Job |
| --- | --- |
| `src/lib/validation.ts` | Checks and corrects each record |
| `src/lib/zraValidationRules.ts` | The tax rules and accepted field names |
| `src/lib/fileProcessing.ts` | Reads and writes each file format |
| `src/components/` | The page |

## Run it

```bash
npm install --legacy-peer-deps
npm run dev
npm test
```

## Limits

The rules cover common cases, not all of Zambian tax law. Check the current rules before you submit.

## How it was built

The interface was redesigned and bugs were fixed in December 2026 with help from Claude, an AI assistant.
