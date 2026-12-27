// Every word of the three home page scenes. The 3D code holds none of it, apart from code samples.
import type { Lang } from './i18n';
import { roles, type Role } from './resume';

/** The roles found in each layer of the dig, newest layer first. Their text comes from the resume. */
const LAYERS = {
  slab: ['viooh', 'lseg'],
  containers: ['penguin', 'dbc'],
  fossil: ['e-core', 'zap-saude', 'meritest'],
  bedrock: ['azanonatec'],
};
export type Layer = keyof typeof LAYERS;

export function findRole(id: string): Role {
  const role = roles.find((r) => r.id === id);
  if (!role) throw new Error(`No role "${id}" in resume.ts`);
  return role;
}
export const layers = Object.fromEntries(
  Object.entries(LAYERS).map(([layer, ids]) => [layer, ids.map(findRole)]),
) as Record<Layer, Role[]>;

/** "2019 – 2023", or "2023 – now" for the current job. */
export function years(list: Role[], now: string): string {
  const end = list.some((r) => !r.end) ? now : list.map((r) => r.end!).sort().at(-1)!.slice(0, 4);
  return `${list.map((r) => r.start).sort()[0].slice(0, 4)} – ${end}`;
}

const en = {
  now: 'now',
  atWork: 'At work',
  onResume: 'See it on the resume',
  rail: 'Drag to move through the scenes',
  version: { simple: 'Simple version', deep: '3D version', slow: 'The 3D is slow on this device.', use: 'Use the simple version', exit: 'exit' },
  machine: {
    title: 'I take software from keypress to production',
    lead: "I'm Marcelo, a software engineer who ships with AI. Press the gold key and follow it down: to production, to the work behind it, and to the 20 years underneath.",
    step: 'What you see',
    start: 'Press Enter',
    resume: 'Open the resume',
    jump: 'Or go straight to',
    jumpKitchen: 'the kitchen',
    jumpDig: 'my career',
    or: 'or',
    hint: 'Press some keys, or drag up to move on.',
    draft: {
      title: 'The model writes a draft',
      text: [
        'The key is now a change on its way. A prompt goes in and tokens come out. It is fast, and it is only a draft.',
        'It lets me try languages and designs I never had the time to explore.',
      ],
    },
    tests: {
      title: 'The tests get a vote',
      text: [
        'One red light and the barrier stays down, whoever wrote the code.',
        "Someone still has to decide what's worth building, check it before it leaves, and own the result. That's my job.",
      ],
      break: 'Break a test',
      fix: 'Fix the test',
      green: 'All green',
      blocked: 'Blocked: 1 test failed',
    },
    ship: {
      title: "Then it reaches someone's hand",
      text: 'This page got here the same way. Claude Opus 5.6 wrote the code for these scenes, I chose what to build, and the checks had to pass before it went live.',
      source: 'Read the code',
      next: 'See the work behind it',
    },
  },
  kitchen: {
    step: 'How it gets made',
    title: 'One floor down, the work',
    lead: 'The phone showed the result. The key falls through to where it was made, and that never goes right the first time.',
    start: 'Follow the key',
    hint: 'Click the pan to toss it.',
    prep: {
      title: 'Install the dependencies',
      text: 'The ingredients are the real stack behind these scenes:',
      items: [
        ['spaghetti', 'Spaghetti', 'GLSL shaders'],
        ['tomato', 'Tomato', 'three.js'],
        ['garlic', 'Garlic', 'Astro'],
        ['basil', 'Basil', 'GitHub Actions'],
        ['chilli', 'Chilli', 'Claude Opus 5.6'],
        ['parmesan', 'Parmesan', 'Node test runner'],
      ],
    },
    burnt: {
      title: 'The first run fails',
      code: ['first try', 'expected  dinner', 'received  smoke'],
      text: 'It happened here too. The first version of this page was a good-looking kitchen that said nothing about software, so it was rebuilt.',
    },
    fix: {
      title: 'Read the log, fix, run again',
      comment: 'test first',
      text: 'I learn from my mistakes and do better the next time. Here, the fix was to put the code in the picture.',
    },
    plate: {
      title: 'Shipped',
      code: '1 dish shipped',
      text: 'This is what reached the phone. Knowing how to save a burnt first try takes years, and those are under the floor.',
      next: 'Break through the floor',
    },
  },
  dig: {
    step: 'What it stands on',
    title: 'Under the floor, my career',
    lead: 'The key keeps falling, through every job that taught me how to do this. The newest layer is on top. The bedrock is from 2006.',
    start: 'Keep falling',
    slab: {
      title: 'Top layer: fast systems, and AI',
      text: 'The code on the slab is real too. It twirls the spaghetti in the kitchen.',
      hint: 'Rub the slab to brush off the rest of the dust.',
    },
    containers: {
      title: 'Container layer: microservices',
      before: 'In 2018 I also wrote down ',
      link: 'the Docker commands I kept looking up',
      after: ', in Portuguese.',
    },
    fossil: {
      title: 'Fossil layer: many branches',
      items: [
        ['head', 'HEAD', 'the latest commit'],
        ['branch', 'branch', 'an idea that worked'],
        ['merge', 'merge', 'where it came home'],
        ['dead', 'unmerged', "an idea that didn't"],
      ],
    },
    bedrock: {
      title: 'Bedrock: the key fits',
      text: 'It lands in the keyboard of the oldest computer here. Same key, 20 years earlier. Type something and press it:',
      label: 'Command',
      run: 'Enter',
      back: 'Press it again from the top',
    },
  },
  /** Read by the page script: words on the 3D screens, and the answers of the old terminal. */
  script: {
    machine: {
      promptIn: 'prompt in', tokensOut: 'tokens out', onItsWay: '1 change on its way', live: 'your keyboard, live',
      committed: 'committed', typing: 'typing', shipped: 'OK, shipped', stillServing: 'still serving',
      lastOne: 'the last one', pass: 'tests: pass', fail: 'tests: fail',
    },
    kitchen: {
      ready: 'ready to run', installing: 'installing dependencies', cooking: 'cooking', tooHot: 'heat too high',
      reading: 'reading the log', again: 'cooking again', shipped: '1 dish shipped',
    },
    eggs: {
      cow: 'This page has Super Cow Powers.', level: 'There is no secret level.',
      powers: 'Super Cow Powers are on. Click or tap a scene.', bug: 'Patch found a bug.', fixed: 'Bug fixed. Patch has another page to check.',
    },
    terminal: {
      notFound: 'not found',
      tryHelp: 'try help',
      commands: {
        help: ['whoami  ls  cook  clear', 'git log  git blame', 'sudo apt-get  konami'],
        whoami: ['marcelo,', 'software engineer', 'who ships with AI'],
        'git log': ['8330cd6 introduction post', '88c13be rebuild with Astro', '1910f4d first post, 2018'],
        'git blame': ['me, with Claude', '(the burnt pan is mine)'],
        ls: ['machine/ kitchen/ dig/', 'node_modules/'],
        cook: ['heat: medium', 'dinner is on its way'],
        'sudo cook': ['chef says no'],
        'sudo apt-get': ['this page has', 'Super Cow Powers'],
        konami: ['calling Patch'],
        exit: ['back to normal'],
        'hello, world': ['hello, you'],
      } as Record<string, string[]>,
    },
  },
};

const pt: typeof en = {
  now: 'hoje',
  atWork: 'No trabalho',
  onResume: 'Ver no currículo',
  rail: 'Arraste para percorrer as cenas',
  version: { simple: 'Versão simples', deep: 'Versão 3D', slow: 'O 3D está lento neste aparelho.', use: 'Usar a versão simples', exit: 'sair' },
  machine: {
    title: 'Eu levo software da tecla à produção',
    lead: 'Sou o Marcelo, engenheiro de software que entrega com IA. Aperte a tecla dourada e desça com ela: até a produção, até o trabalho por trás dela e até os 20 anos que sustentam tudo.',
    step: 'O que você vê',
    start: 'Apertar Enter',
    resume: 'Abrir o currículo',
    jump: 'Ou veja',
    jumpKitchen: 'a cozinha',
    jumpDig: 'a minha carreira',
    or: 'ou',
    hint: 'Aperte teclas ou arraste para cima.',
    draft: {
      title: 'O modelo escreve um rascunho',
      text: [
        'A tecla agora é uma mudança a caminho. Entra um prompt e saem tokens. É rápido, e é só um rascunho.',
        'Assim eu testo linguagens e designs que nunca tive tempo de explorar.',
      ],
    },
    tests: {
      title: 'Os testes têm direito a voto',
      text: [
        'Uma luz vermelha e a cancela não sobe, não importa quem escreveu o código.',
        'Alguém ainda precisa decidir o que vale a pena criar, conferir antes de sair e assumir o resultado. Esse é o meu trabalho.',
      ],
      break: 'Quebrar um teste',
      fix: 'Consertar o teste',
      green: 'Tudo verde',
      blocked: 'Bloqueado: 1 teste falhou',
    },
    ship: {
      title: 'Aí chega à mão de alguém',
      text: 'Esta página chegou aqui do mesmo jeito. O Claude Opus 5.6 escreveu o código destas cenas, eu escolhi o que criar, e as verificações tiveram que passar antes de ir ao ar.',
      source: 'Ler o código',
      next: 'Ver o trabalho por trás',
    },
  },
  kitchen: {
    step: 'Como é feito',
    title: 'Um andar abaixo, o trabalho',
    lead: 'O celular mostrou o resultado. A tecla cai até onde ele foi feito, e isso nunca dá certo de primeira.',
    start: 'Seguir a tecla',
    hint: 'Clique na panela para virar a massa.',
    prep: {
      title: 'Instale as dependências',
      text: 'Os ingredientes são a stack real por trás destas cenas:',
      items: [
        ['spaghetti', 'Espaguete', 'shaders GLSL'],
        ['tomato', 'Tomate', 'three.js'],
        ['garlic', 'Alho', 'Astro'],
        ['basil', 'Manjericão', 'GitHub Actions'],
        ['chilli', 'Pimenta', 'Claude Opus 5.6'],
        ['parmesan', 'Parmesão', 'testes do Node'],
      ],
    },
    burnt: {
      title: 'A primeira execução falha',
      code: ['primeira tentativa', 'esperado  jantar', 'recebido  fumaça'],
      text: 'Aqui também foi assim. A primeira versão desta página era uma cozinha bonita que não dizia nada sobre software, então foi refeita.',
    },
    fix: {
      title: 'Ler o log, corrigir, rodar de novo',
      comment: 'testar antes',
      text: 'Aprendo com os meus erros e faço melhor na próxima vez. Aqui, a correção foi colocar o código na imagem.',
    },
    plate: {
      title: 'Entregue',
      code: '1 prato entregue',
      text: 'Foi isso que chegou ao celular. Saber salvar uma primeira tentativa queimada leva anos, e eles estão embaixo do piso.',
      next: 'Quebrar o piso',
    },
  },
  dig: {
    step: 'O que sustenta tudo',
    title: 'Embaixo do piso, a minha carreira',
    lead: 'A tecla continua caindo, por todos os trabalhos que me ensinaram a fazer isso. A camada mais nova está em cima. A rocha firme é de 2006.',
    start: 'Continuar caindo',
    slab: {
      title: 'Camada de cima: sistemas rápidos e IA',
      text: 'O código na pedra também é de verdade. É ele que enrola o espaguete da cozinha.',
      hint: 'Esfregue a pedra para tirar o resto da poeira.',
    },
    containers: {
      title: 'Camada dos containers: microsserviços',
      before: 'Em 2018, também anotei ',
      link: 'os comandos do Docker que eu vivia procurando',
      after: '.',
    },
    fossil: {
      title: 'Camada do fóssil: vários branches',
      items: [
        ['head', 'HEAD', 'o commit mais recente'],
        ['branch', 'branch', 'uma ideia que deu certo'],
        ['merge', 'merge', 'onde ela voltou para casa'],
        ['dead', 'sem merge', 'uma ideia que não deu'],
      ],
    },
    bedrock: {
      title: 'Rocha firme: a tecla encaixa',
      text: 'Ela cai no teclado do computador mais antigo daqui. A mesma tecla, 20 anos antes. Digite algo e aperte:',
      label: 'Comando',
      run: 'Enter',
      back: 'Apertar de novo desde o começo',
    },
  },
  script: {
    machine: {
      promptIn: 'entra prompt', tokensOut: 'saem tokens', onItsWay: '1 mudança a caminho', live: 'seu teclado, ao vivo',
      committed: 'commit feito', typing: 'digitando', shipped: 'OK, no ar', stillServing: 'ainda no ar,',
      lastOne: 'a anterior', pass: 'testes: ok', fail: 'testes: falha',
    },
    kitchen: {
      ready: 'pronto para rodar', installing: 'instalando dependências', cooking: 'cozinhando', tooHot: 'fogo alto demais',
      reading: 'lendo o log', again: 'cozinhando de novo', shipped: '1 prato entregue',
    },
    eggs: {
      cow: 'Esta página tem Poderes de Super Vaca.', level: 'Não existe nenhuma fase secreta.',
      powers: 'Poderes de Super Vaca ligados. Clique ou toque em uma cena.', bug: 'O Patch achou um bug.', fixed: 'Bug corrigido. O Patch tem outra página para conferir.',
    },
    terminal: {
      notFound: 'não existe',
      tryHelp: 'tente help',
      commands: {
        help: ['whoami  ls  cook  clear', 'git log  git blame', 'sudo apt-get  konami'],
        whoami: ['marcelo,', 'engenheiro de software', 'que entrega com IA'],
        'git log': ['8330cd6 post de introdução', '88c13be site novo em Astro', '1910f4d 1o post, 2018'],
        'git blame': ['eu, com o Claude', '(a panela queimada é minha)'],
        ls: ['machine/ kitchen/ dig/', 'node_modules/'],
        cook: ['fogo: médio', 'o jantar está a caminho'],
        'sudo cook': ['o chef disse não'],
        'sudo apt-get': ['esta página tem', 'Poderes de Super Vaca'],
        konami: ['chamando o Patch'],
        exit: ['tudo normal de novo'],
        'hello, world': ['olá, você'],
      },
    },
  },
};

export const scenes: Record<Lang, typeof en> = { en, pt };
