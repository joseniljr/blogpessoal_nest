/* eslint-disable prettier/prettier */
import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DeleteResult, ILike, Repository } from 'typeorm';
import { TemaService } from '../../tema/services/tema.service';
import { Postagem } from '../entities/postagem.entity';

@Injectable()
export class PostagemService {
  constructor(
    @InjectRepository(Postagem)
    private postagemRepository: Repository<Postagem>,
    private temaService: TemaService,
  ) {}

  async findAll(): Promise<Postagem[]> {
    return await this.postagemRepository.find({
      relations: {
        tema: true,
        usuario: true,
      },
    });
  }

  // get por ID
  async findById(id: number): Promise<Postagem> {
    // procura no banco de dados pela postagem, e guarda o resultado na variavel
    const postagem = await this.postagemRepository.findOne({
      where: {
        id,
      },
      relations: {
        tema: true,
        usuario: true,
      },
    });
    // se não achou a postagemali em cima, da um erro de "Postagem não encontrada" pro usuário
    if (!postagem) {
    throw new HttpException('Postagem não encontrada!', HttpStatus.NOT_FOUND);
    }
    //se achou a postagem la em cima, devolve ela pro usuario
    return postagem;
  }

  async findAllByTitulo(titulo: string): Promise<Postagem[]> {
    return await this.postagemRepository.find({
      where: {
        titulo: ILike(`%${titulo}%`),
      },
      relations: {
        tema: true,
        usuario: true,
      },
    });
  }

  async create(postagem: Postagem): Promise<Postagem> {
    await this.findById(postagem.id);

    await this.temaService.findById(postagem.tema.id);

    return await this.postagemRepository.save(postagem); // Salva no banco
  }

  async update(postagem: Postagem): Promise<Postagem> {
    // Atualiza uma postagem existente
    await this.findById(postagem.id); // Garante que existe antes de atualizar

    await this.temaService.findById(postagem.tema.id);

    return await this.postagemRepository.save(postagem); // Salva as alterações
  }

  async delete(id: number): Promise<DeleteResult> {
    await this.findById(id);

    return await this.postagemRepository.delete(id);
  }
}
