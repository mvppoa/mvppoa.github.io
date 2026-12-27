---
title: Comandos úteis para o Docker
description: Uma lista de comandos do Docker e do Docker Compose para ter sempre à mão.
category: devops
date: 2018-02-06T15:11:35-02:00
path: /docker/comandos/2018/02/06/comandos-uteis-para-o-docker.html
---

Comecei a trabalhar com o Docker recentemente e, para centralizar o conhecimento
e ter fácil acesso aos comandos, criei uma lista para facilitar o uso. 

Tem alguma sugestão ou truque? Entre em contato comigo que ficarei feliz em atualizar a lista.

## Listar todas imagens Docker

```sh
docker images -a
```

## Listar todos os containers Docker que estão rodando

```sh
docker ps
```

## Listar todos os containers Docker

```sh
docker ps -a
```

## Iniciar um container Docker

```sh
docker start <container name>
```

## Parar um container Docker

```sh
docker stop <container name>
```

## Matar todos os containers que estão rodando

```sh
docker kill $(docker ps -q)
```

## Ver os logs de um container que está rodando

```sh
docker logs <container name>
```

## Deletar todos os containers que estão parados
Use a opção -f para deletar todos os containers.

```sh
docker rm $(docker ps -a -q)
```

## Remover uma imagem docker

```sh
docker rmi <image name>
```

## Deletar todas as imagens docker

```sh
docker rmi $(docker images -q)
```

## Deletar todas as imagens docker sem tags

```sh
docker rmi $(docker images -q -f dangling=true)
```

## Deletar todas as imagens

```sh
docker rmi $(docker images -q)
```

## Deletar todos os volumes pendurados

```sh
docker volume rm -f $(docker volume ls -f dangling=true -q)
```

## SSH em um container Docker que está rodando
Usado para ter acesso à linha de comando do container (geralmente linux).

```sh
sudo docker exec -it <container name> bash
```

## Usar o Docker Compose para construir containers
Rodar no diretório do seu arquivo docker-compose.yml.

```sh
docker-compose build
```

## Usar o Docker para iniciar um grupo de containers
Rodar no diretório do seu arquivo docker-compose.yml.

```sh
docker-compose up -d
```

Este comando vai dizer ao Docker pegar a versão mais recente do container de um 
repositório e não usar a que está no cache local.

```sh
docker-compose up -d --force-recreate
```

## Parar containers docker e reconstruir

```sh
docker-compose stop -t 1
docker-compose rm -f
docker-compose pull
docker-compose build
docker-compose up -d
```

## Seguir os logs de containers Docker com o compose

```sh
docker-compose logs -f
```

## Salvar um container que está rodando como uma imagem

```sh
docker commit <image name> <name for image>
```

## Seguir os dados de um container rodando pelo Docker Compose

```sh
docker-compose logs pump <name>
```
