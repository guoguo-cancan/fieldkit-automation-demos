# Fieldkit · Service automation demos

Three browser apps for support teams. Download the repository with **Code → Download ZIP**, extract it and open any HTML file listed below in Chrome. No account or API key required.

All examples use fictional data. Changes stay in local browser storage. Email approval and text delivery are simulated. No real messages are sent.

## Dispatch | Email triage

Open [mail.html](mail.html). Add an email with the subject “Password reset issue” and the message “Urgent! Login error”. Inspect the routing keywords, edit the draft and approve it. Ambiguous requests go to manual review.

![Dispatch inbox with an editable billing reply](mail.png)

## Grove Cleaning | SMS follow-ups

Open [sms.html](sms.html). Reply to Olivia, advance the clock by 30 minutes and add a new inbound message. Use **Next opening** to test an overnight reminder. Send STOP as an inbound message to disable replies and START to resume.

![Grove conversation queue, simulated clock and activity log](sms.png)

## Northline | Handbook search

Open [docs.html](docs.html). Search for refund times, inspect the highlighted passage and edit the policy in the article index. The search ranks keyword matches and quotes source passages. Try an unrelated query to see the fallback.

![Northline handbook with an article citation](docs.png)

## Development

The repository uses a flat layout. The shared template is in base.html. Each app has its own JavaScript file. Use Node.js 20+ to rebuild the three standalone pages.

~~~sh
node build.cjs
npm install --no-save playwright
node test.cjs
node covers.cjs
~~~

Tests use an installed Google Chrome browser and refresh the three screenshots. The cover script generates optional 4:3 images.

## Optional local rewriting

With Ollama running locally and qwen2.5:7b installed, run **node server.cjs** and visit http://127.0.0.1:4177/ . Set OLLAMA_MODEL to use another installed model. Only the explicit rewrite action sends draft text or an excerpt to the local Ollama endpoint. Review output before use. Core routing, scheduling and retrieval work offline without a model.
