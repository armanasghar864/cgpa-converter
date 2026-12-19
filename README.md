# CGPA Converter

A simple tool that converts a CGPA into an estimated percentage or a German grade.

**Live site:** https://armanasghar864.github.io/cgpa-converter/

## Features

- Supports 4.0, 5.0 and 10.0 CGPA scales
- **General estimate:** CGPA ÷ scale × 100
- **University profile:** save your own university's rule (multiplier and offset)
- **Custom formula:** percentage = CGPA × multiplier + offset
- **German grade:** modified Bavarian formula, result cut after one decimal
- Copy the result with one tap
- Works on phones and computers, no sign-up

## German grade formula

German grade = 1 + 3 × (max CGPA − your CGPA) ÷ (max CGPA − minimum passing CGPA)

1.0 is the best German grade and 4.0 is the lowest pass.

## Important

This tool gives estimates only. It does not certify academic equivalence. Universities may use their own conversion rules, so always confirm with your university. Saved university profiles are entered by the user and are not verified.

## Files

- `index.html`: page structure
- `style.css`: design
- `script.js`: calculation logic

## License

Free to use for learning and personal projects.
