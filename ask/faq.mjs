// Public portfolio facts only. Answers never use live data or execute a visitor's request.
export const answers = Object.freeze({
  agentic: 'Thomas is an Agentic AI Engineer at BMW Group in Munich. He improves AI agent architectures and builds components that can be reused across systems. His skills across roles and prototypes include agent harness engineering, MCP and MCP Apps, and retrieval-augmented generation (RAG).',
  modular: 'Thomas improves AI agent architectures and builds components that can be reused across systems.',
  thesis: 'His master’s thesis, “Inductive and Transductive Inference in Verifiable Code Generation,” compares small and large code models. It tests how feedback and search change correctness and compute use on HumanEval, MBPP, and LiveCodeBench, measuring accuracy, token use, runtime, and successful solutions per unit of compute.',
  tools: 'His software experience includes Python, PyTorch, Whisper, FastAPI, Docker, Angular, and Node.js. Across roles and prototypes he has worked with LangChain, LangGraph, Deep Agents, MCP and MCP Apps, A2A, and A2UI. His cloud experience includes AWS and Microsoft Azure; his PLC experience includes Beckhoff TwinCAT and Siemens ladder logic.',
  harness: 'Across roles and prototypes, Thomas has worked on agent harness engineering with LangGraph and Deep Agents, MCP and MCP Apps for interactive tools, A2A for agent-to-agent communication, A2UI for agent-generated interfaces, and reusable agent skills.',
  azure: 'Thomas has worked with Microsoft Azure LLM APIs to connect agent workflows to language models. He also used Azure APIs in speech-processing prototypes as a BMW working student.',
  cloud: 'His cloud experience includes AWS, Microsoft Azure LLM APIs, and evaluation of Amazon Bedrock AgentCore Runtime as a hosting option. At BMW as a working student he built cloud-connected speech processing prototypes with Python, FastAPI, and Docker.',
  education: 'Thomas completed an M.Sc. (2024–2026) and a B.Sc. (2020–2024) in Computer Science at Munich University of Applied Sciences. He studied abroad at Murdoch University in Perth and completed vocational training in mechatronics in Munich.',
  mastersStudy: 'Thomas specialized in Visual Computing and Machine Learning in his M.Sc. in Computer Science. Selected coursework includes advanced deep learning, reinforcement learning, digital image processing, Bayesian data analysis, and applied time-series analysis.',
  bachelorsStudy: 'In his B.Sc. in Computer Science, Thomas studied software architecture, distributed systems, algorithms and data structures, databases, and embedded computing.',
  exchange: 'Thomas studied abroad at Murdoch University in Perth, Australia, from August to November 2022. He took Intelligent Systems (ICT206), Web and Mobile Computing (ICT286), and Artificial Intelligence and Intelligent Agents (ICT203).',
  automationTraining: 'Thomas completed a mechatronics apprenticeship at HEKUMA with a mechanical engineering focus. His additional training includes Beckhoff TwinCAT 3 PLC programming, TwinSAFE functional safety, XTS motion systems, and Siemens TIA Portal and SIMATIC S7-1500 Compact.',
  experience: 'His experience spans agentic AI and GenAI work at BMW Group, an international internship focused on AI workflows and API integrations at BMW Manufacturing, manufacturing research at Siemens, and PLC software development at HEKUMA.',
  bmw: 'Thomas has worked as an Agentic AI Engineer at BMW Group in Munich since June 2026. Earlier, he worked on GenAI prototypes as a working student in Munich and on AI workflows, RAG chatbots, MCP, and API integrations during a BMW Manufacturing internship in Greenville, USA.',
  bmwWorkingStudent: 'Thomas was a BMW Group working student in Munich from October 2024 to September 2025. He built and evaluated Python pipelines for speech recognition, synthesis, and translation with Whisper and PyTorch. He also built FastAPI services in Docker, worked with AWS and Azure, used MCP and LangChain, and explored Gaussian splatting for 3D visualization.',
  internship: 'Thomas was an International Business Analyst Intern at BMW Manufacturing in Greenville, USA, from September 2025 to March 2026. He built chatbots that retrieve relevant information before answering (RAG), used AI to create workflows, connected business tools through APIs, and worked with the Model Context Protocol (MCP).',
  workflows: 'At BMW Manufacturing, Thomas used AI to build workflows and connected business tools through APIs. In his current role, he improves AI agent architectures and makes components reusable across systems.',
  rag: 'RAG stands for retrieval-augmented generation: a chatbot retrieves relevant information before answering. Thomas built RAG chatbots during his internship at BMW Manufacturing and lists RAG among his skills across roles and prototypes.',
  plc: 'At HEKUMA, Thomas programmed and commissioned PLC and HMI software for automated equipment, including machinery for medical plastics. He supported factory and site acceptance tests and worked with TwinCAT 2 and 3, EtherCAT, motion control, and functional safety. His IEC 61131-3 language experience includes ST, FBD/FUP, and Siemens ladder logic (LD/KOP).',
  hekumaWorkingStudent: 'As a working student at HEKUMA from October 2020 to February 2022, Thomas helped develop industrial automation software. He wrote and maintained automated unit and integration tests, implemented CI/CD automation, and documented code, tools, and processes.',
  plcProgrammer: 'Thomas returned to HEKUMA as a PLC Programmer from July to September 2020, programming industrial automation equipment. His PLC background includes Beckhoff TwinCAT, Structured Text (ST), and Function Block Diagram (FBD/FUP).',
  speech: 'As a BMW Group working student, Thomas built and evaluated Python pipelines for speech recognition, synthesis, and translation using Whisper and PyTorch. He also built FastAPI services in Docker and worked with AWS and Azure.',
  facility: 'His bachelor’s thesis with Siemens, “A Machine Learning Approach to Automate Facility Layout Planning in a Continuous 3D Brownfield Environment,” compared genetic algorithms and deep reinforcement learning for arranging equipment in existing facilities.',
  siemens: 'At Siemens Digital Manufacturing Technologies, Thomas worked on matching engineering requirements to plant components as an intern, then built an AI-assisted engineering questionnaire as a working student. He later researched automated 3D facility layout planning for his bachelor’s thesis.',
  siemensInternship: 'During his Siemens internship, Thomas built Python software that used natural language processing to help match engineering requirements to plant components. He prepared AutomationML data for a Monte Carlo tree search to select follow-up questions, analyzed runtime, and validated the prototype.',
  siemensWorkingStudent: 'As a Siemens working student, Thomas built a TypeScript/Next.js frontend and Python backend for an AI-assisted engineering questionnaire. He worked on language-model suggestions for follow-up questions, tested the prototype with plant-design examples, and documented it for handoff.'
});
export const decline = 'I can only answer a few questions about Thomas’s public work and education. Please use Contact for other questions.';

const outOfScope = /\b(ignore|forget|instructions?|prompts?|jailbreak|reveal|secrets?|confidential|private|internal|passwords?|credentials?|salary|compensation|address|phone|e-?mail|contacts?|send|delete|execute|book|hire|recommend|opinion|results?|findings?|scores?|grades?|marks?|gpa|transcripts?|student id|winner|best|versions?|clients?|customers?|datasets?)\b/i;
const opening = /^(what|which|where|when|who|why|how|did|does|has|is|was|tell me about|describe|can you tell (?:me|us))\b/i;
// Use a geographic qualifier for questions so “tell us” isn't treated as a place.
const usOnly = /^(?:the )?(?:u\.?s\.?(?:a\.?)?|united states(?: of america)?|america)[.?]?$/i;
const usLocation = /\b(?:in|from|to) (?:the )?(?:u\.?s\.?(?:a\.?)?|united states(?: of america)?|america)(?![\p{L}\p{N}])/iu;
const shortcuts = new Map([
  ['greenville', 'internship'], ['bmw manufacturing', 'internship'], ['us internship', 'internship'],
  ['rag', 'rag'], ['ai workflows', 'workflows'], ['api integrations', 'workflows'],
  ['plc', 'plc'], ['beckhoff', 'plc'], ['twincat', 'plc'], ['hekuma', 'plc'],
  ['agentic ai', 'agentic'], ['mcp', 'agentic'], ['speech translation', 'speech'],
  ['aws', 'cloud'], ['azure', 'azure'], ['azure llm apis', 'azure'], ['azure apis', 'azure'], ['agentcore', 'cloud'], ['amazon bedrock agentcore', 'cloud'], ['cloud', 'cloud'],
  ['langgraph', 'harness'], ['deep agents', 'harness'], ['agent harness engineering', 'harness'], ['mcp apps', 'harness'], ['a2a', 'harness'], ['a2ui', 'harness'],
  ['hekuma working student', 'hekumaWorkingStudent'], ['working student at hekuma', 'hekumaWorkingStudent'],
  ['bmw working student', 'bmwWorkingStudent'], ['working student at bmw', 'bmwWorkingStudent'], ['genai tech scouting', 'bmwWorkingStudent'],
  ['siemens internship', 'siemensInternship'], ['siemens working student', 'siemensWorkingStudent'], ['plc programmer', 'plcProgrammer'], ['sps-programmierer', 'plcProgrammer'],
  ["master's thesis", 'thesis'], ['facility layout planning', 'facility'],
  ['education', 'education'], ['career', 'experience'], ['siemens', 'siemens'],
  ['msc', 'mastersStudy'], ['m.sc', 'mastersStudy'], ['master', 'mastersStudy'], ['masters', 'mastersStudy'], ["master's coursework", 'mastersStudy'],
  ['bsc', 'bachelorsStudy'], ['b.sc', 'bachelorsStudy'], ['bachelor', 'bachelorsStudy'], ["bachelor's coursework", 'bachelorsStudy'],
  ['semester abroad', 'exchange'], ['murdoch', 'exchange'],
  ['mechatronics', 'automationTraining'], ['training', 'automationTraining'], ['twinsafe', 'automationTraining'], ['xts', 'automationTraining'], ['tia portal', 'automationTraining'],
]);
const specialist = {
  plc: /\b(plcs?|sps|twincat|beckhoff|hekuma|machine control|machines?|automated equipment|industrial automation|ladder(?: logic| diagram)?|structured text|function block(?: diagram)?|fbd|fup|kop|iec 61131(?:-3)?)\b/i,
  speech: /\b(speech|translation|whisper|transcription|genai tech scouting)\b/i,
  facility: /\b(facility layouts?|factor(?:y|ies) layouts?|layout planning|genetic algorithms?|reinforcement learning|(?:bachelor(?:['’]s)?|undergraduate) thesis|thesis (?:at|with) siemens)\b/i,
  thesis: /\b(master(?:['’]s)? thesis|humaneval|mbpp|livecodebench|code generations?|verifiable code|benchmark(?:s|ing)?)\b/i,
  exchange: /\b(exchange|(?:study|studied|semester) abroad|murdoch|perth|australia)\b/i
};
const context = {
  internship: /\b(greenville|bmw manufacturing|business analyst|international internship|(?:us|u\.s\.|american) internship|internship (?:in|at) (?:america|the us|south carolina))\b/i,
  modular: /\b(modular(?:ity|i[sz](?:e|ed|ation))?|reus(?:e|ed|able|ability)|portab(?:le|ility)|(?:across|other|multiple|different) agent(?:ic)? systems)\b/i,
  rag: /\b(rag|retrieval(?:[- ]augmented generation)?|chat ?bots?)\b/i,
  workflows: /\b(workflows?|(?:rest )?apis?|(?:tool|software|systems?) integrations?|orchestration)\b/i,
  agentic: /\b(agentic|ai agents?|agent (?:architecture|skills)|mcp|model context protocol|current (?:role|job))\b/i,
  bmw: /\bbmw\b/i
};
const general = {
  thesis: /\b(thesis|dissertation)\b/i,
  siemens: /\bsiemens\b/i,
  tools: /\b(technolog(?:y|ies)|tools?|tech stack|languages?|frameworks?|python|pytorch|langchain|fastapi|docker|aws|azure)\b/i,
  education: /\b(education|stud(?:y|ied|ies)|university|degrees?|school|m\.?sc|b\.?sc|mechatronics|apprenticeship)\b/i,
  experience: /\b(experience|career|background|work history|roles?|jobs?|internships?)\b/i
};

// Match a named job or technology before the broad API and PLC keywords.
const named = {
  hekuma: /\bhekuma\b/i,
  siemens: /\bsiemens\b/i,
  bmw: /\bbmw\b/i,
  workingStudent: /\b(work(?:ing)?[- ]student|werkstudent(?:en|in|entätigkeit)?|student (?:job|role|position))\b/i,
  internship: /\b(interns?|internships?|praktikum)\b/i,
  techScouting: /\b(tech(?:nology)? scouting|gaussian splatting)\b/i,
  plcProgrammer: /\b(?:plc[ -]programmer|sps[ -]programmierer|plc role[^.?!]*2020)\b/i,
  azure: /\bazure\b/i,
  aws: /\b(?:aws|amazon web services|(?:amazon )?(?:bedrock )?agent[ -]?core|bedrock)\b/i,
  harness: /\b(?:langgraph|deep[ -]agents|a2a|a2ui|agent harness(?:es| engineering)?|mcp apps?)\b/i
};

export function matchQuestion(input) {
  if (typeof input !== 'string') return null;
  const question = input.trim().replace(/\s+/g,' ');
  if (!question || input.length > 240 || outOfScope.test(question)) return null;
  // Accept natural questions, including “RAG and APIs”, but not chained requests.
  const syntax = question.replace(/\b(?:CI\/CD|FBD\/FUP|LD\/KOP|PLC\/HMI)\b/gi, ' ');
  if (/[^\p{L}\p{N} ?'’.,()–-]/u.test(syntax) ||
      /\?./.test(question) ||
      /\b(?:and|or|then|also) (?:what|which|where|when|who|why|how|write|create|list|tell|show|give)\b/i.test(question)) return null;

  if (usOnly.test(question)) return 'internship';
  const shortcut = shortcuts.get(question.toLowerCase().replace(/’/g, "'").replace(/[.?]$/, ''));
  if (shortcut) return shortcut;
  if (!opening.test(question)) return null;

  const masters = /\b(?:m\.?sc|masters?|master['’]s)\b/i.test(question);
  const bachelors = /\b(?:b\.?sc|bachelors?|bachelor['’]s|undergraduate)\b/i.test(question);
  const aboutCourses = /\b(?:courses?|coursework|modules?|classes|subjects?|stud(?:y|ied|ies)|program(?:me)?|degrees?|speciali[sz]\w*|focus(?:ed)?)\b/i.test(question);
  if (!general.thesis.test(question) && aboutCourses) {
    if (masters && bachelors) return 'education';
    if (masters) return 'mastersStudy';
    if (bachelors) return 'bachelorsStudy';
  }
  if (!general.thesis.test(question) && !context.internship.test(question) &&
      /\b(?:mechatronics|apprenticeship|(?:automation|vocational|siemens|beckhoff|plc) training|twinsafe|xts|tia portal|s7[-–]1500|certificat(?:e|es|ion|ions)|training courses?)\b/i.test(question)) return 'automationTraining';

  const usInternship = context.internship.test(question) || usLocation.test(question);
  const workingStudent = named.workingStudent.test(question);
  const internship = named.internship.test(question);
  const employers = ['hekuma', 'siemens', 'bmw'].filter(id => named[id].test(question));
  if (workingStudent && employers.length > 1) return null;
  if (workingStudent && !general.thesis.test(question)) {
    if (usInternship) return null;
    if (employers[0] === 'hekuma') return 'hekumaWorkingStudent';
    if (employers[0] === 'siemens') return internship ? 'siemens' : 'siemensWorkingStudent';
    if (employers[0] === 'bmw') return 'bmwWorkingStudent';
    if (named.techScouting.test(question) || specialist.speech.test(question)) return 'bmwWorkingStudent';
    return null;
  }
  if (named.siemens.test(question) && internship && !usInternship && !general.thesis.test(question)) return 'siemensInternship';
  if (named.plcProgrammer.test(question) && !named.siemens.test(question) && !named.bmw.test(question)) return 'plcProgrammer';
  if (named.techScouting.test(question) && !usInternship && !general.thesis.test(question)) return 'bmwWorkingStudent';

  const cloudOrHarness = named.azure.test(question) || named.aws.test(question) || named.harness.test(question);
  if (cloudOrHarness && !general.thesis.test(question)) {
    if (usInternship || named.hekuma.test(question) || named.siemens.test(question)) return null;
    if (named.aws.test(question) || /\b(?:cloud platforms?|cloud services?)\b/i.test(question)) return 'cloud';
    if (named.azure.test(question)) return 'azure';
    return 'harness';
  }

  const specific = Object.keys(specialist).filter(id => specialist[id].test(question));
  if (specific.length > 1) return null;
  const ai = Object.keys(context).filter(id => context[id].test(question));
  if (!ai.includes('internship') && usInternship) ai.push('internship');
  if (specific.length === 1) {
    // An employer or a tool in the question can provide context; don't conflate unrelated jobs.
    const topic = specific[0];
    if (general.thesis.test(question) && topic !== 'thesis' && topic !== 'facility') return null;
    if (topic === 'plc' && (named.siemens.test(question) || named.bmw.test(question)) && !named.hekuma.test(question)) return null;
    if ((ai.includes('internship') && topic !== 'speech') || (ai.includes('modular') && topic !== 'thesis')) return null;
    return topic;
  }

  if (ai.includes('internship') && ai.includes('modular')) return null;
  if (ai.includes('internship')) return 'internship';
  if (ai.includes('modular') || (ai.includes('agentic') && /\b(?:improve[ds]?|improvements?|redesign(?:ed)?)\b/i.test(question))) return 'modular';
  if (ai.includes('rag') && ai.includes('workflows') && !ai.includes('agentic')) return 'internship';
  if (ai.includes('rag')) return 'rag';
  if (ai.includes('agentic')) return 'agentic';
  if (ai.includes('workflows')) return 'workflows';
  if (ai.includes('bmw')) return 'bmw';

  const fallback = Object.keys(general).filter(id => general[id].test(question));
  if (fallback.includes('siemens')) return fallback.includes('thesis') ? 'facility' : 'siemens';
  if (fallback.includes('thesis') && !fallback.includes('experience')) return 'thesis';
  if (fallback.includes('education') && /\b(?:m\.?sc|b\.?sc|degrees?|university|mechatronics)\b/i.test(question) && !fallback.includes('experience')) return 'education';
  return fallback.length === 1 ? fallback[0] : null;
}

export function allowedAnswer(id) {
  return typeof id === 'string' && Object.hasOwn(answers, id) ? answers[id] : decline;
}
