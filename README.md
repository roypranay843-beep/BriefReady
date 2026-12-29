# BriefReady

Team AI star • HackTheFuture Round 2

Open dist/index.html directly, or run **node serve.cjs** with Node.js 20+ and visit http://127.0.0.1:8715/. No account, npm install or keys required to run the app. Publish the contents of dist at the root of a static host. No form content is transmitted.

## Walkthrough
1. Select Website and Review request. Select a quotation and compare the highlighted text. Try Mark unclear, then Restore.
2. Preview the three choices in Simulator. Use Ask this first, then open Draft & copy. There should still be just two tasks.
3. Edit each section. Copy it or download the combined text. Changes stay in the tab until reset or reload. Rebuilding the draft asks before discarding edits.
4. Try “Build a website. No checkout. Aimed at parents.” Check the exclusion and the audience suggestion.

## Implementation
- dist/review.js splits English clauses, classifies direct statements and qualifiers, stores literal quotes, checks gaps, prioritises questions, and builds tasks from confirmed entries. The simulator changes only question priority.
- dist/classifier.js trains a multinomial naive Bayes model in memory on 48 short authored examples across six topics. Unknown phrases with sufficient evidence get a question labelled as uncertain. These scores do not verify client intent.
- dist/app.js handles state and rendering using textContent, selection ranges and browser download and clipboard APIs. dist/index.html and style.css provide the responsive layout. serve.cjs only serves the listed static files.
- No cloud LLM, external libraries in the runtime, external training data, user accounts, server storage or analytics. The local model is narrow and cannot reason like a general language model.

## Verification
Run **node test.cjs** for the 20 fixed English cases and invariants. Optional browser tests require Playwright and Chrome. Install Playwright in a separate environment or use npm install --no-save playwright. Run **node browser-test.cjs**. Set TEST_URL to test a served version. The clipboard assertion uses a stub. Tests generate review and simulator screenshots in the current folder.

## Limits and credits
Compound clauses and negation can confuse the rules. Unfamiliar requests need manual review. A quote can be accurate even when its interpretation is wrong. Three scenario families are available. Text does not survive a reload.

The project follows the organizer’s BriefReady brief and AI star’s Round 1 plan. The website sample expands the organizer’s example. ChatGPT and Codex assisted with planning and generated the implementation, tests and documentation. The team must verify and report its own contributions separately. No field testing or time savings claimed.
