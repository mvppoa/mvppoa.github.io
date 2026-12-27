// The resume, in both languages. The facts come from Marcelo's LinkedIn profile.
// After a change here, run `npm run resume-pdf` to refresh the two PDFs.
import type { Lang } from './i18n';

export type Text = Record<Lang, string>;

const same = (text: string): Text => ({ en: text, pt: text });

export interface Role {
  id: string;
  company: string;
  title: Text;
  place: Text;
  /** Year and month, such as 2023-02. No end means the current job. */
  start: string;
  end?: string;
  summary: Text;
  /** The id lets the home page scenes quote a single point. */
  points?: (Text & { id?: string })[];
  skills: SkillId[];
}

/** The skills visitors can filter by, in the order they are shown. */
export const skills = {
  java: same('Java'),
  spring: same('Spring'),
  microservices: { en: 'Microservices', pt: 'Microsserviços' },
  latency: { en: 'Low latency', pt: 'Baixa latência' },
  kafka: same('Kafka'),
  aws: same('AWS'),
  linux: same('Linux'),
  cicd: same('CI/CD'),
  agents: { en: 'AI agents', pt: 'Agentes de IA' },
} satisfies Record<string, Text>;

export type SkillId = keyof typeof skills;

export const profile = {
  headline: {
    en: 'Senior software engineer. Fast backend systems, and AI agents for the people who build them.',
    pt: 'Engenheiro de software sênior. Sistemas de backend rápidos e agentes de IA para quem os constrói.',
  },
  place: { en: 'England, United Kingdom', pt: 'Inglaterra, Reino Unido' },
  summary: [
    {
      en: 'I build backend systems that have to stay fast under pressure, and AI agents that help engineers work on them. At VIOOH, I scale services to support a high volume of transactions.',
      pt: 'Construo sistemas de backend que precisam continuar rápidos sob pressão e agentes de IA que ajudam engenheiros a trabalhar neles. Na VIOOH, escalo serviços para suportar um grande volume de transações.',
    },
    {
      en: 'I have been shipping production software since 2006, from payments, music royalties and logistics in Brazil to high-frequency trading and a digital out-of-home marketplace in the UK.',
      pt: 'Coloco software em produção desde 2006: de pagamentos, royalties de música e logística no Brasil a negociação de alta frequência e um marketplace de mídia digital out-of-home no Reino Unido.',
    },
    {
      en: 'That experience shapes how I use AI. Agents get clear limits, their output is checked before anyone relies on it, and people make the final decisions.',
      pt: 'Essa experiência define como uso IA. Os agentes têm limites claros, o resultado é verificado antes que alguém dependa dele e as decisões finais são das pessoas.',
    },
  ] satisfies Text[],
};

export const roles: Role[] = [
  {
    id: 'viooh',
    company: 'VIOOH',
    title: { en: 'Senior Software Engineer', pt: 'Engenheiro de Software Sênior' },
    place: { en: 'London, UK', pt: 'Londres, Reino Unido' },
    start: '2023-02',
    summary: {
      en: 'A programmatic digital out-of-home (DOOH) marketplace. I scale its services to support a high volume of transactions and stay fast and stable.',
      pt: 'Marketplace programático de mídia digital out-of-home (DOOH). Escalo os serviços para suportar um grande volume de transações e continuar rápidos e estáveis.',
    },
    points: [
      {
        en: 'Reworked many of the platform’s backend services to handle growing traffic reliably.',
        pt: 'Reformulei muitos dos serviços de backend da plataforma para lidar com o aumento do tráfego de forma confiável.',
      },
      {
        id: 'agents',
        en: 'Help lead AI adoption in engineering. Built and released an internal tool, independent of any one LLM, that uses agents to map code across repositories, so engineers find answers quickly.',
        pt: 'Ajudo a liderar a adoção de IA na engenharia. Criei e lancei uma ferramenta interna, independente de um LLM específico, que usa agentes para mapear o código de vários repositórios e dar respostas rápidas aos engenheiros.',
      },
      {
        id: 'test-environments',
        en: 'Built on-demand test environments: each feature can get its own services, messaging and temporary database.',
        pt: 'Criei ambientes de teste sob demanda: cada funcionalidade pode ter seus próprios serviços, mensageria e banco de dados temporário.',
      },
      {
        en: 'Spoke on the AI panel at VIOOH Week 2026.',
        pt: 'Participei do painel sobre IA na VIOOH Week 2026.',
      },
    ],
    skills: ['java', 'spring', 'microservices', 'latency', 'kafka', 'aws', 'linux', 'cicd', 'agents'],
  },
  {
    id: 'lseg',
    company: 'London Stock Exchange Group (Refinitiv)',
    title: { en: 'Lead Software Engineer', pt: 'Engenheiro de Software Líder' },
    place: { en: 'Nottingham area, UK', pt: 'Região de Nottingham, Reino Unido' },
    start: '2019-04',
    end: '2023-02',
    summary: {
      en: 'Gateways for high-frequency trading, where I helped bring latency down. I joined Refinitiv, which LSEG acquired in January 2021.',
      pt: 'Gateways para negociação de alta frequência, em que ajudei a reduzir a latência. Entrei na Refinitiv, adquirida pela LSEG em janeiro de 2021.',
    },
    points: [
      {
        en: 'Reworked gateway internals to use less memory.',
        pt: 'Reformulei partes internas dos gateways para usar menos memória.',
      },
      {
        en: 'Tuned Red Hat Enterprise Linux for the hardware, using NUMA configuration and CPU pinning to keep work close to its memory.',
        pt: 'Ajustei o Red Hat Enterprise Linux ao hardware, com configuração de NUMA e CPU pinning para manter o processamento perto da memória.',
      },
    ],
    skills: ['spring', 'microservices', 'latency', 'linux', 'cicd'],
  },
  {
    id: 'penguin',
    company: 'Penguin Formula',
    title: { en: 'Senior Java Developer', pt: 'Desenvolvedor Java Sênior' },
    place: { en: 'Lisbon area, Portugal', pt: 'Região de Lisboa, Portugal' },
    start: '2018-10',
    end: '2019-04',
    summary: {
      en: 'Built a REST API in Java 8 and Spring Boot for DPO One, a platform that helps companies avoid data breaches and comply with GDPR.',
      pt: 'Construí uma API REST em Java 8 e Spring Boot para o DPO One, plataforma que ajuda empresas a evitar vazamentos de dados e a cumprir o GDPR.',
    },
    skills: ['java', 'spring', 'microservices', 'linux', 'cicd'],
  },
  {
    id: 'dbc',
    company: 'DBC Company',
    title: { en: 'Senior Java Developer', pt: 'Desenvolvedor Java Sênior' },
    place: { en: 'Porto Alegre area, Brazil', pt: 'Região de Porto Alegre, Brasil' },
    start: '2017-01',
    end: '2018-10',
    summary: {
      en: 'Built microservices with Spring Boot, Kafka and MongoDB for the fintech Saque e Pague, and modernised logistics and shipment-tracking systems for TNT.',
      pt: 'Construí microsserviços com Spring Boot, Kafka e MongoDB para a fintech Saque e Pague e modernizei sistemas de logística e rastreamento de entregas da TNT.',
    },
    skills: ['java', 'spring', 'microservices', 'kafka', 'linux', 'cicd'],
  },
  {
    id: 'e-core',
    company: 'e-Core',
    title: { en: 'Java Developer', pt: 'Desenvolvedor Java' },
    place: { en: 'Porto Alegre area, Brazil', pt: 'Região de Porto Alegre, Brasil' },
    start: '2015-05',
    end: '2017-01',
    summary: {
      en: 'Built Java microservices for Tango, the royalty management system of Warner Chappell Music, using Cassandra, Elasticsearch and RabbitMQ.',
      pt: 'Construí microsserviços em Java para o Tango, sistema de gestão de royalties da Warner Chappell Music, com Cassandra, Elasticsearch e RabbitMQ.',
    },
    skills: ['java', 'spring', 'microservices', 'linux', 'cicd'],
  },
  {
    id: 'zap-saude',
    company: 'Zap Saúde',
    title: { en: 'Java Developer', pt: 'Desenvolvedor Java' },
    place: { en: 'Porto Alegre area, Brazil', pt: 'Região de Porto Alegre, Brasil' },
    start: '2013-05',
    end: '2015-04',
    summary: {
      en: 'Built an online booking platform for health services, on the web and mobile, and ran it on AWS. Also led the team.',
      pt: 'Construí uma plataforma de agendamento on-line de serviços de saúde, para web e celular, e a mantive na AWS. Também liderei a equipe.',
    },
    skills: ['java', 'spring', 'aws', 'linux'],
  },
  {
    id: 'meritest',
    company: 'Meritest',
    title: { en: 'PHP Developer', pt: 'Desenvolvedor PHP' },
    place: { en: 'Porto Alegre, Brazil', pt: 'Porto Alegre, Brasil' },
    start: '2012-01',
    end: '2015-05',
    summary: {
      en: 'Built features for an online tool that measures technical knowledge for hiring and training.',
      pt: 'Desenvolvi funcionalidades para uma ferramenta on-line que mede conhecimento técnico em contratações e treinamentos.',
    },
    skills: ['linux'],
  },
  {
    id: 'azanonatec',
    company: 'Azanonatec',
    title: { en: 'Developer', pt: 'Desenvolvedor' },
    place: { en: 'Porto Alegre area, Brazil', pt: 'Região de Porto Alegre, Brasil' },
    start: '2006-02',
    end: '2012-01',
    summary: {
      en: 'Built payment software, including software for credit card machines, a Java server for ISO 8583 card messages, a parking system on card terminals and a web app for smart lockers.',
      pt: 'Construí software de pagamentos, incluindo programas para máquinas de cartão de crédito, um servidor Java para mensagens de cartão ISO 8583, um sistema de estacionamento em terminais de cartão e um aplicativo web para armários inteligentes.',
    },
    skills: ['java', 'linux'],
  },
];

export const education: { title: Text; school: string; when: string }[] = [
  {
    title: {
      en: 'Agentic Workflows: Design and Implementation (short course)',
      pt: 'Agentic Workflows: Design and Implementation (curso de curta duração)',
    },
    school: 'Oxford Lifelong Learning, University of Oxford',
    when: '2025',
  },
  {
    title: {
      en: 'Associate degree, Systems Analysis and Development',
      pt: 'Tecnólogo em Análise e Desenvolvimento de Sistemas',
    },
    school: 'QI Escolas e Faculdades',
    when: '2010–2013',
  },
];

export const languages: { name: Text; level: Text }[] = [
  { name: { en: 'English', pt: 'Inglês' }, level: { en: 'native or bilingual', pt: 'nativo ou bilíngue' } },
  { name: { en: 'Portuguese', pt: 'Português' }, level: { en: 'native or bilingual', pt: 'nativo ou bilíngue' } },
  { name: { en: 'Spanish', pt: 'Espanhol' }, level: { en: 'limited working', pt: 'profissional limitado' } },
];

export const formatMonth = (month: string, lang: Lang) =>
  new Date(`${month}-01T00:00:00Z`).toLocaleDateString(lang === 'en' ? 'en-GB' : 'pt-BR', {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).replace(' de ', ' ');
