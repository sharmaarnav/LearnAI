// Diagrams for the guides. A guide places one with <!-- fig:name -->.
'use strict';
const { box, flow, branch, fig } = require('../lib/diagram.js');

const nest = (items) => items.reduceRight((inner, [t, s]) => `<div class="nest"><b>${t}</b><small>${s}</small>${inner}</div>`, '');
const table = (head, rows) => `<div class="table-scroll"><table class="stack"><thead><tr>${head.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(([a, ...r]) => `<tr><th scope="row">${a}</th>${r.map((x, i) => `<td data-l="${head[i + 1]}">${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const lane = (title, steps) => `<p class="lane-title">${title}</p>${flow(steps)}`;

module.exports = {
  terms: fig('How the AI terms fit inside each other', nest([
    ['Artificial intelligence', 'Machines that do intelligent tasks'],
    ['Machine learning', 'Learns patterns from examples'],
    ['Deep learning', 'Uses neural networks with many layers'],
    ['Generative AI', 'Creates text, code, images, audio or video'],
    ['Large language models', 'Built for language and code, such as the models behind ChatGPT, Claude, Gemini and Copilot'],
  ])),
  training: fig('The training loop', flow([
    ['Predict', 'The model makes a guess'], ['Measure', 'The error is the loss'], ['Adjust', 'Weights change a little'],
  ], { loop: 'Repeat over many examples' })),
  answer: fig('How an LLM writes an answer', flow([
    ['Your text', 'The capital of France is'], ['Tokens', 'Cut into chunks, then numbers'], ['Attention', 'Weighs which words matter'], ['Next token', 'Paris is very likely', 'key'],
  ], { loop: 'Add the token and go again until the answer is done' })),
  stages: fig('From raw model to assistant', flow([
    ['Pre-training', 'Learns to predict text'], ['Fine-tuning', 'Learns to follow instructions'], ['Preference tuning', 'Learns which answers people prefer'], ['Assistant', 'Ready to test and release', 'key'],
  ])),
  rag: fig('How RAG works', lane('Done once, and again when documents change', [
    ['Documents', 'Policies, manuals, tickets'], ['Chunks', 'Small pieces of text'], ['Embeddings', 'Numbers for meaning'], ['Vector database', 'Stores them all', 'key'],
  ]) + lane('Done for each question', [
    ['Question', 'What is the expense limit?'], ['Search', 'Find the closest chunks', 'key'], ['Model', 'Reads chunks and question'], ['Answer', 'With its sources', 'good'],
  ])),
  choose: `<h3>Prompt, RAG or fine-tuning?</h3>${table(['Method', 'What changes', 'Good for', 'Watch out for'], [
    ['Better prompt', 'Only the text you send', 'Most first attempts', 'Space in the context window'],
    ['RAG', 'The documents the model can read', 'Facts that change, such as company policy', 'Who can add or read documents'],
    ['Fine-tuning', 'The weights, or small add-ons to them', 'Style, format and narrow tasks', 'Facts that go out of date'],
  ])}`,
  stack: (layers) => fig('The AI stack', `<ol class="tower" reversed>${layers.map(([id, name, what]) => `<li><b><a href="#${id}">${name}</a></b><span>${what}</span></li>`).join('')}</ol>`, 'Read it from the bottom up. Each layer depends on the ones below it.'),
  loop: fig('The agent loop', flow([
    ['Goal', 'Set by a person'], ['Plan', 'Split into steps'], ['Act', 'Call a tool', 'key'], ['Observe', 'Read the result'], ['Finish or ask', 'Return the work, or get approval', 'good'],
  ], { loop: 'If the result is poor, plan and act again', mid: true })),
  patterns: table(['Pattern', 'How it works', 'Use it when'], [
    ['ReAct', 'Think, act, read the result, repeat', 'Each step depends on the last one'],
    ['Plan and execute', 'Write the whole plan, then carry it out', 'The work is predictable, such as a standard report'],
    ['Several agents', 'One researches, one writes, one reviews', 'The job is large. It costs more and is harder to debug'],
    ['Self-check', 'The agent tests its own work', 'There is a real check, such as running the tests'],
  ]),
  approval: fig('Should the agent do this alone?', branch('Can the action be undone?', [
    { when: 'Yes', steps: [['Let it act', 'With narrow, short-lived access'], ['Log it', 'Every tool call', 'good']] },
    { when: 'No, or not sure', steps: [['Stop and show it', 'What it will do, and to what'], ['Person approves', 'Such as a payment or an email', 'key'], ['Log it', 'With who approved', 'good']] },
  ])),
  injection: fig('How indirect prompt injection works', flow([
    ['Attacker', 'Hides instructions in a page, email or file', 'bad'], ['You', 'Ask the AI to read it'], ['Model', 'Mistakes the text for an instruction'], ['Harm', 'Data leaves through a tool', 'bad'],
  ]), 'The safest place to break the chain is the last step: limit the tools, and ask for approval before anything sensitive.'),
  threats: table(['Part of the system', 'Example of an attack', 'First defence'], [
    ['<a href="#t-prompt">Prompts and output</a>', 'A web page tells the model to ignore its rules', 'Limit what the model can reach'],
    ['<a href="#t-data">Data and RAG</a>', 'A poisoned document lands in the knowledge base', 'Control who can add content'],
    ['<a href="#t-model">Model</a>', 'Many queries copy its behaviour', 'Rate limits and monitoring'],
    ['<a href="#t-agent">Agents and tools</a>', 'One bad instruction uses wide access', 'Narrow, short-lived access'],
    ['<a href="#t-supply">Supply chain</a>', 'A model file runs code when loaded', 'Trusted formats and hash checks'],
    ['<a href="#t-ops">Operations</a>', 'An API key leaks through a log', 'A secret manager and key rotation'],
  ]),
};
