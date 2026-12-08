import mongoose from '../config/conexao.js';
import Usuario from '../models/Usuario.js';
import Estudante from '../models/Estudante.js';
import Empresa from '../models/Empresa.js';

export default class AdminPerfilController {
  static async visualizar(req, res) {
    if (!mongoose.isObjectIdOrHexString(req.params.id))
      return res.status(404).render('erro/404');

    const usuario = await Usuario.findById(req.params.id);
    if (!usuario) return res.status(404).render('erro/404');

    const [estudante, empresa] = await Promise.all([
      usuario.tipo === 'ESTUDANTE'
        ? Estudante.findOne({ usuario: usuario._id }).populate('curso campus')
        : null,
      usuario.tipo === 'EMPRESA' ? Empresa.findOne({ usuario: usuario._id }) : null
    ]);

    return res.render('admin/usuario-perfil', { usuario, estudante, empresa });
  }
}
