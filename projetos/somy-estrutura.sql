-- Estrutura extraída do script acadêmico enviado por Pedro Henrique.
-- CREATE/USE/ALTER preservados; sem INSERT, UPDATE ou registros de exemplo.
-- Extração para estudo; este arquivo não foi executado ou validado em MySQL.
CREATE DATABASE db_loja_somy;

Use db_loja_somy;

CREATE TABLE tb_cargos(
id_cargos integer unsigned not null,
nome varchar(50) not null,
descricao varchar(200) not null,
salario decimal(8,2) not null,
PRIMARY KEY (id_cargos)
);

CREATE TABLE tb_funcionario(
id_funcionario integer unsigned not null,
nome varchar(100) not null,
CPF varchar(14) not null unique,
endereco varchar(100) not null,
cidade varchar(100) not null,
telefone varchar(20) not null,
cargo INTEGER UNSIGNED NOT NULL,
primary key (id_funcionario),
Foreign Key (cargo) references tb_cargos(id_cargos)
);

CREATE TABLE tb_fornecedor(
CNPJ varchar(20) unique not null,
Nome varchar(100) not null,
telefone varchar(14) not null,
Email varchar(50),
Endereço varchar(50),
PRIMARY KEY (CNPJ)
);

CREATE TABLE tb_despesas(
id_despesa Integer unsigned not null,
descricao varchar(100) not null,
categoria varchar(100) not null,
valor_pago decimal(8,2) not null,
forma_pagamento enum('Boleto', 'Crédito', 'Débito', 'Pix', 'Transferência') not null,
CNPJ_fornecedor varchar(20) not null,
Data_pagamento date not null,
primary key (id_despesa),
foreign key (CNPJ_fornecedor) references tb_fornecedor(CNPJ)
);

CREATE TABLE tb_produtos(
id_produto integer unsigned not null,
Nome varchar(100) not null,
valor_produto decimal(8,2) not null,
estoque integer not null,
primary key(id_produto)
);

CREATE TABLE tb_acessorios(
produto_id integer unsigned not null,
tipo varchar(45) not null,
cor varchar(45) not null,
compatibilidade varchar(45) not null,
conexao varchar(45) not null,
primary key (produto_id),
foreign key (produto_id) references tb_produtos(id_produto)
);

CREATE TABLE tb_console(
produto_id integer unsigned not null,
mídia varchar(45) not null,
geracao varchar(45) not null,
fabricante varchar(45) not null,
primary key (produto_id),
foreign key (produto_id) references tb_produtos(id_produto)
);

CREATE TABLE tb_jogos(
produto_id integer unsigned not null,
plataforma varchar(45) not null,
genero varchar(45) not null,
classificacao varchar(45) not null,
primary key (produto_id),
foreign key (produto_id) references tb_produtos(id_produto)
);

CREATE TABLE tb_reposicao(
Id_reposicao INTEGER UNSIGNED NOT NULL,
id_produto INTEGER UNSIGNED NOT NULL,
CNPJ_fornecedor VARCHAR(20) NOT NULL,
id_funcionario INTEGER UNSIGNED NOT NULL,
qnt_item INTEGER NOT NULL,
valor_compra DECIMAL(8,2) NOT NULL,
data_reposicao DATE NOT NULL,
PRIMARY KEY (Id_reposicao),
FOREIGN KEY (id_produto) REFERENCES tb_produtos(id_produto),
FOREIGN KEY (CNPJ_fornecedor) REFERENCES tb_fornecedor(CNPJ),
FOREIGN KEY (id_funcionario) REFERENCES tb_funcionario(id_funcionario)
);

CREATE TABLE tb_cliente(
cod_cliente integer unsigned not null,
nome varchar(100) not null,
CPF varchar(14) not null unique,
endereco varchar(100) not null,
email varchar(100) not null,
telefone varchar(20) not null,
primary key (cod_cliente)
);

CREATE TABLE tb_vendas(
cod_venda integer unsigned not null,
cliente_cod integer unsigned not null,
produto_id integer unsigned not null,
funci_id integer unsigned not null,
qnt_item integer not null,
valor_unitario decimal(8,2) not null,
garantia varchar (20) not null,
data_venda date not null,
forma_pag enum('Crédito', 'Débito', 'Pix') not null,
primary key (cod_venda),
foreign key (cliente_cod) references tb_cliente(cod_cliente),
foreign key (produto_id) references tb_produtos(id_produto),
foreign key (funci_id) references tb_funcionario(id_funcionario)
);

CREATE TABLE tb_receita(
id_receita integer unsigned not null,
origem_venda integer unsigned not null,
descricao varchar(100) not null,
valor_total decimal(8,2) not null,
data_recebimento date not null,
primary key (id_receita),
foreign key (origem_venda) references tb_vendas(cod_venda)
);

ALTER TABLE tb_funcionario
ADD COLUMN sexo Enum('Masculino', 'Feminino', 'Outros');
