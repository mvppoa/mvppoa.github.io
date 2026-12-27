---
title: "Vinte anos em produção e um novo jeito de experimentar"
description: "Já trabalhei com pagamentos, gateways de negociação e mídia digital out-of-home. Agora a IA me deixa testar os projetos que eu não conseguia fazer à mão, e um deles já me enganou."
category: ai
date: 2026-12-27
---

Sou Marcelo Fachinelli. Comecei a colocar software em produção em 2006, em uma empresa da região de Porto Alegre que fazia software para máquinas de cartão de crédito. Trabalhei em um servidor para ISO 8583, um formato de mensagem usado em transações com cartão, e em um sistema de estacionamento que rodava em maquininhas.

De lá para cá, passei por royalties de música, rastreamento de entregas e gateways de negociação de alta frequência na London Stock Exchange Group. Parte desse último trabalho era decidir em qual núcleo do processador cada tarefa deveria rodar, para ficar perto da memória que usava. Hoje escalo serviços na VIOOH, um marketplace programático de mídia digital out-of-home (DOOH), para que aguentem um grande volume de transações e continuem rápidos.

Em sistemas assim, ninguém reescreve um serviço em uma linguagem nova só para ver como é. E havia projetos meus que eu não conseguia explorar, porque isso significava escrever todo o código à mão.

## O que mudou

A IA me deu liberdade para explorar qualquer linguagem e qualquer design, e para testar o que funciona e o que não funciona. Posso começar pela ideia, e não por tudo o que eu teria que aprender antes de testá-la.

Meu trabalho no dia a dia também mudou. Na VIOOH, criei uma ferramenta interna que usa agentes de IA para mapear o código dos nossos repositórios, para que os engenheiros encontrem respostas rápido.

## O experimento que parecia bem

Em novembro de 2026, resolvi descobrir quanto de um canal no YouTube eu conseguia automatizar com o Claude. Um PC em casa acordava a cada duas horas, pegava o próximo trabalho e o levava do roteiro à narração e ao envio. Em pouco mais de três semanas, o log registrou 35 vídeos longos e 52 Shorts.

A etapa mais cara era fazer a IA ler imagens. Em dezembro, essa etapa ganhou uma versão mais leve, com folhas de imagem menores. Os vídeos continuavam saindo, e tudo parecia bem.

Não estava. Em várias rodadas, uma configuração esquecida apontava o código novo para a pasta errada. O código quebrava, o sistema voltava para as imagens antigas e caras e seguia em frente sem avisar ninguém. A prova estava nos logs, mas só apareceu mais tarde, quando eles foram analisados com calma.

Nenhum modelo inventou nada aqui. Foi um erro comum de configuração, escondido por um plano B que funcionou em silêncio demais. Quando a versão leve rodava de verdade, cortava cerca de um terço do uso de IA da etapa.

## O que ficou de lição

Hoje consigo construir muito mais rápido, e isso inclui coisas que estão quebradas sem ninguém notar. Por isso, os hábitos de produção continuam valendo: medir o que o sistema faz, e não o que você pediu para ele fazer, e garantir que todo plano B faça barulho.

Trato os agentes de IA do mesmo jeito. Eles têm limites claros, o resultado é verificado antes que alguém dependa dele e a decisão final é de uma pessoa.

Vou publicar um post por semana, em português e em inglês, sobre o que estou construindo e o que quebra no caminho. A história completa desse canal, com os números, vem em um próximo post.

Um plano B já escondeu uma falha de você? Quero saber como foi. Você me encontra no [LinkedIn](https://www.linkedin.com/in/marcelofachinelli/).
