// The site used to be one long page. Send old links such as /#f-rag to the new page.
(function () {
  'use strict';
  var id = location.hash.slice(1);
  var pages = [
    [/^(how-ai-works|ai-basic|ml-basic|dl-basic|llm-basic|f-training|f-rag)$/, 'how-ai-works.html'],
    [/^ai-stack$/, 'ai-stack.html'],
    [/^(agentic-ai|agent-.+)$/, 'ai-agents.html'],
    [/^(threats|t-.+)$/, 'ai-threats.html'],
    [/^glossary$/, 'glossary.html'],
    [/^faq$/, 'questions.html'],
  ];
  pages.forEach(function (p) {
    if (p[0].test(id)) location.replace(p[1] + (/-/.test(id) && !/^(how-ai-works|ai-stack|agentic-ai)$/.test(id) ? '#' + id : ''));
  });
}());
