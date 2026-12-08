import mongoose from '../config/conexao.js';
import Usuario from '../models/Usuario.js';
import Estudante from '../models/Estudante.js';
import Empresa from '../models/Empresa.js';
import Convenio from '../models/Convenio.js';
import { calcularPerfilEstudante, calcularPerfilEmpresa } from '../utils/perfilCompleto.js';
import { NOME_CAMPUS } from '../utils/campus.js';
import { avatarDoUsuario } from '../services/avatar.js';

export default class AdminPerfilController {
  static async visualizar(req, res) {
    if (!mongoose.isObjectIdOrHexString(req.params.id))
      return res.status(404).render('erro/404');

    const usuario = await Usuario.findById(req.params.id);
    if (!usuario) return res.status(404).render('erro/404');

    const [estudante, empresa, avatarUsuario] = await Promise.all([
      usuario.tipo === 'ESTUDANTE'
        ? Estudante.findOne({ usuario: usuario._id }).populate('usuario curso campus')
        : null,
      usuario.tipo === 'EMPRESA'
        ? Empresa.findOne({ usuario: usuario._id }).populate('usuario')
        : null,
      avatarDoUsuario(usuario)
    ]);
    const convenio = empresa
      ? await Convenio.findOne({ empresa: empresa._id }).sort('-dataFinal')
      : null;

    return res.render('admin/usuario-perfil', {
      usuario,
      estudante,
      empresa,
      convenio,
      avatarUsuario,
      nomeCampus: NOME_CAMPUS,
      conclusaoPerfil: estudante
        ? calcularPerfilEstudante(estudante, estudante.usuario)
        : empresa
          ? calcularPerfilEmpresa(empresa, empresa.usuario)
          : null
    });
  }
}
