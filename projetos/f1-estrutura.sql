-- Estrutura extraída do script acadêmico enviado por Pedro Henrique.
-- CREATE/USE/ALTER preservados; sem INSERT, UPDATE ou registros de exemplo.
-- Extração para estudo; este arquivo não foi executado ou validado em MySQL.
CREATE DATABASE db_formula_1;

USE db_formula_1;

CREATE TABLE tb_paises (
codigo INTEGER NOT NULL,
nome VARCHAR(100),
PRIMARY KEY (codigo)
);

CREATE TABLE tb_equipes (
sigla VARCHAR(5) NOT NULL,
nome VARCHAR(100) NOT NULL,
PRIMARY KEY (sigla)
);

CREATE TABLE tb_pilotos (
numero INTEGER NOT NULL AUTO_INCREMENT,
nome VARCHAR(100) NOT NULL,
cod_pais INTEGER NOT NULL,
sigla_equipe VARCHAR(5) NOT NULL,
PRIMARY KEY (numero),
FOREIGN KEY (cod_pais) references tb_paises(codigo),
FOREIGN KEY (sigla_equipe) references tb_equipes(sigla)
);

CREATE TABLE tb_corridas (
sigla_gp VARCHAR(5) NOT NULL,
nome_gp VARCHAR(100) NOT NULL,
cod_pais INTEGER NOT NULL,
qnt_voltas INTEGER NOT NULL,
PRIMARY KEY (sigla_gp),
FOREIGN KEY (cod_pais) references tb_paises(codigo)
);

CREATE TABLE tb_participante (
posicao_largada VARCHAR(3) NOT NULL,
num_piloto INTEGER NOT NULL AUTO_INCREMENT,
sigla_corrida VARCHAR(5) NOT NULL,
FOREIGN KEY (num_piloto) references tb_pilotos(numero),
FOREIGN KEY (sigla_corrida) references tb_corridas(sigla_gp)
);

ALTER TABLE tb_pilotos
ADD salario INTEGER NOT NULL;
