import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { Rol, TipoRol } from '../rol/entities/rol.entity.js';
import { Usuario } from '../usuario/entities/usuario.entity.js';
import { UsuarioRol } from '../usuario_rol/entities/usuario_rol.entity.js';
import { Categoria } from '../categoria/entities/categoria.entity.js';
import { Prenda } from '../prenda/entities/prenda.entity.js';

@Injectable()
export class SeedService implements OnModuleInit {
  private readonly logger = new Logger(SeedService.name);

  constructor(
    private readonly config: ConfigService,
    @InjectRepository(Rol) private readonly rolRepo: Repository<Rol>,
    @InjectRepository(Usuario) private readonly usuarioRepo: Repository<Usuario>,
    @InjectRepository(UsuarioRol) private readonly usuarioRolRepo: Repository<UsuarioRol>,
    @InjectRepository(Categoria) private readonly categoriaRepo: Repository<Categoria>,
    @InjectRepository(Prenda) private readonly prendaRepo: Repository<Prenda>,
  ) {}

  async onModuleInit() {
    if (this.config.get<string>('SEED_ON_START') !== 'true') return;
    try {
      await this.seedRolesYUsuarios();
      await this.seedCategoriasYPrendas();
      this.logger.log('Datos iniciales de KatuStyle verificados correctamente.');
    } catch (error) {
      this.logger.warn(`No se pudo ejecutar el seed inicial: ${(error as Error).message}`);
    }
  }

  private async seedRolesYUsuarios() {
    for (const nombreRol of [TipoRol.ADMIN, TipoRol.VENDEDOR, TipoRol.CLIENTE]) {
      const exists = await this.rolRepo.findOneBy({ nombreRol });
      if (!exists) {
        await this.rolRepo.save(this.rolRepo.create({ nombreRol }));
      }
    }

    const demoUsers = [
      {
        nombre: 'Elena Sánchez',
        username: 'elena.admin',
        email: 'admin@katustyle.com',
        pass: 'Admin123*',
        rol: TipoRol.ADMIN,
      },
      {
        nombre: 'Oscar Felipe',
        username: 'oscar.vendedor',
        email: 'vendedor@katustyle.com',
        pass: 'Ventas2026*',
        rol: TipoRol.VENDEDOR,
      },
      {
        nombre: 'Marina Quispe',
        username: 'marina.cliente',
        email: 'cliente@gmail.com',
        pass: 'Cliente123*',
        rol: TipoRol.CLIENTE,
      },
    ];

    for (const u of demoUsers) {
      let user = await this.usuarioRepo.findOneBy({ email: u.email });
      if (!user) {
        user = await this.usuarioRepo.save(
          this.usuarioRepo.create({
            nombre: u.nombre,
            username: u.username,
            email: u.email,
            password: await bcrypt.hash(u.pass, 10),
          }),
        );
        const rol = await this.rolRepo.findOneBy({ nombreRol: u.rol });
        if (rol) {
          await this.usuarioRolRepo.save(
            this.usuarioRolRepo.create({ idUsuario: user.idUsuario, idRol: rol.idRol }),
          );
        }
      }
    }
  }

  private async seedCategoriasYPrendas() {
    let chompas = await this.categoriaRepo.findOneBy({ nombre: 'Chompas' });
    if (!chompas) {
      chompas = await this.categoriaRepo.save(
        this.categoriaRepo.create({
          nombre: 'Chompas',
          descripcion: 'Chompas de tejido clásico, grueso y línea de angora',
        }),
      );
    }

    let poleras = await this.categoriaRepo.findOneBy({ nombre: 'Poleras' });
    if (!poleras) {
      poleras = await this.categoriaRepo.save(
        this.categoriaRepo.create({
          nombre: 'Poleras',
          descripcion: 'Poleras con detalles en encaje, guipur, perlas y pedrería',
        }),
      );
    }

    if ((await this.prendaRepo.count()) > 0) return;

    const catalogo = [
      {
        codigo: 'CHM-TRZ-01',
        nombre: 'Chompa Trenzas Clásica',
        idCategoria: chompas.idCategoria,
        material: 'Tejido acrílico suave',
        tallasDisponibles: ['M', 'L'],
        talla: 'M',
        color: 'Guindo',
        imagen: '/assets/chompas/01_chompa_trenzas_guindo.jpg',
        variantes: [
          { color: 'Guindo', colorHex: '#7A283A', imagen: '/assets/chompas/01_chompa_trenzas_guindo.jpg', stock: 8 },
          { color: 'Azul Marino', colorHex: '#1E3A5F', imagen: '/assets/chompas/02_chompa_trenzas_azul_marino.jpg', stock: 7 },
        ],
        precioCompra: 70,
        precioVenta: 110,
        stock: 15,
        stockMinimo: 5,
      },
      {
        codigo: 'CHM-JAS-02',
        nombre: 'Chompa Jaspeada Cuello Alto',
        idCategoria: chompas.idCategoria,
        material: 'Tejido sintético abrigador',
        tallasDisponibles: ['Estándar', 'M'],
        talla: 'Estándar',
        color: 'Guindo Morado',
        imagen: '/assets/chompas/03_chompa_jaspeada_cuello_guindo_morado.jpg',
        variantes: [
          { color: 'Guindo Morado', colorHex: '#6B2D5C', imagen: '/assets/chompas/03_chompa_jaspeada_cuello_guindo_morado.jpg', stock: 9 },
          { color: 'Verde Tierra', colorHex: '#4A5D4E', imagen: '/assets/chompas/04_chompa_jaspeada_cuello_verde_tierra.jpg', stock: 6 },
        ],
        precioCompra: 65,
        precioVenta: 100,
        stock: 15,
        stockMinimo: 5,
      },
      {
        codigo: 'CHM-TGR-03',
        nombre: 'Chompa Trenzas Gruesa',
        idCategoria: chompas.idCategoria,
        material: 'Tejido grueso invernal',
        tallasDisponibles: ['M', 'L'],
        talla: 'L',
        color: 'Rosa Viejo',
        imagen: '/assets/chompas/05_chompa_trenzas_gruesa_rosa_viejo.jpg',
        variantes: [
          { color: 'Rosa Viejo', colorHex: '#B57C82', imagen: '/assets/chompas/05_chompa_trenzas_gruesa_rosa_viejo.jpg', stock: 6 },
          { color: 'Gris Perla', colorHex: '#C8C8C8', imagen: '/assets/chompas/06_chompa_trenzas_gruesa_gris_perla.jpg', stock: 7 },
        ],
        precioCompra: 85,
        precioVenta: 130,
        stock: 13,
        stockMinimo: 4,
      },
      {
        codigo: 'CHM-ANG-04',
        nombre: 'Chompa Angora Cuello V',
        idCategoria: chompas.idCategoria,
        material: 'Angora premium',
        tallasDisponibles: ['M', 'L'],
        talla: 'M',
        color: 'Gris Carbón',
        imagen: '/assets/chompas/07_chompa_angora_cuello_v_gris_carbon.jpg',
        variantes: [
          { color: 'Gris Carbón', colorHex: '#3B3B3D', imagen: '/assets/chompas/07_chompa_angora_cuello_v_gris_carbon.jpg', stock: 2 },
          { color: 'Café Oscuro', colorHex: '#4E3629', imagen: '/assets/chompas/08_chompa_angora_cuello_v_cafe_oscuro.jpg', stock: 2 },
        ],
        precioCompra: 110,
        precioVenta: 160,
        stock: 4,
        stockMinimo: 5,
      },
      {
        codigo: 'POL-TIR-01',
        nombre: 'Polera Tiras Cruzadas',
        idCategoria: poleras.idCategoria,
        material: 'Algodón rib clásico',
        tallasDisponibles: ['Estándar'],
        talla: 'Estándar',
        color: 'Palo Rosa',
        imagen: '/assets/poleras/03_polera_tiras_cruzadas_palo_rosa.jpg',
        variantes: [
          { color: 'Palo Rosa', colorHex: '#C98A8B', imagen: '/assets/poleras/03_polera_tiras_cruzadas_palo_rosa.jpg', stock: 12 },
          { color: 'Verde Botella', colorHex: '#1F4E3D', imagen: '/assets/poleras/04_polera_tiras_cruzadas_verde_botella.jpg', stock: 10 },
        ],
        precioCompra: 40,
        precioVenta: 65,
        stock: 22,
        stockMinimo: 6,
      },
      {
        codigo: 'POL-ENV-02',
        nombre: 'Polera Encaje Cuello V',
        idCategoria: poleras.idCategoria,
        material: 'Algodón con encaje fino',
        tallasDisponibles: ['Estándar', 'M'],
        talla: 'Estándar',
        color: 'Lila',
        imagen: '/assets/poleras/01_polera_encaje_v_lila.jpg',
        variantes: [
          { color: 'Lila', colorHex: '#9E82B5', imagen: '/assets/poleras/01_polera_encaje_v_lila.jpg', stock: 11 },
          { color: 'Azul Marino', colorHex: '#1D2D50', imagen: '/assets/poleras/02_polera_encaje_v_azul_marino.jpg', stock: 9 },
        ],
        precioCompra: 45,
        precioVenta: 75,
        stock: 20,
        stockMinimo: 6,
      },
      {
        codigo: 'POL-EBT-03',
        nombre: 'Polera Encaje con Botones',
        idCategoria: poleras.idCategoria,
        material: 'Detalle botones y encaje',
        tallasDisponibles: ['M', 'L'],
        talla: 'M',
        color: 'Turquesa',
        imagen: '/assets/poleras/05_polera_encaje_botones_turquesa.jpg',
        variantes: [
          { color: 'Turquesa', colorHex: '#2B8A9C', imagen: '/assets/poleras/05_polera_encaje_botones_turquesa.jpg', stock: 8 },
          { color: 'Azul Petróleo', colorHex: '#1B4D5C', imagen: '/assets/poleras/06_polera_encaje_botones_azul_petroleo.jpg', stock: 7 },
        ],
        precioCompra: 52,
        precioVenta: 85,
        stock: 15,
        stockMinimo: 5,
      },
      {
        codigo: 'POL-SOL-04',
        nombre: 'Polera Solapa Encaje',
        idCategoria: poleras.idCategoria,
        material: 'Cuello solapa bordado',
        tallasDisponibles: ['Estándar', 'M'],
        talla: 'M',
        color: 'Mostaza',
        imagen: '/assets/poleras/13_polera_solapa_encaje_mostaza.jpg',
        variantes: [
          { color: 'Mostaza', colorHex: '#C9972C', imagen: '/assets/poleras/13_polera_solapa_encaje_mostaza.jpg', stock: 6 },
          { color: 'Café Chocolate', colorHex: '#5A3825', imagen: '/assets/poleras/14_polera_solapa_encaje_cafe_chocolate.jpg', stock: 8 },
        ],
        precioCompra: 58,
        precioVenta: 95,
        stock: 14,
        stockMinimo: 4,
      },
      {
        codigo: 'POL-FLR-05',
        nombre: 'Polera Flor con Perlas',
        idCategoria: poleras.idCategoria,
        material: 'Aplicación floral y perlas',
        tallasDisponibles: ['Estándar', 'M'],
        talla: 'Estándar',
        color: 'Rosa Pastel',
        imagen: '/assets/poleras/07_polera_flor_perlas_rosa_pastel.jpg',
        variantes: [
          { color: 'Rosa Pastel', colorHex: '#E6B8C3', imagen: '/assets/poleras/07_polera_flor_perlas_rosa_pastel.jpg', stock: 7 },
          { color: 'Beige', colorHex: '#D8C8B4', imagen: '/assets/poleras/08_polera_flor_perlas_beige.jpg', stock: 6 },
        ],
        precioCompra: 65,
        precioVenta: 105,
        stock: 13,
        stockMinimo: 4,
      },
      {
        codigo: 'POL-PRD-06',
        nombre: 'Polera Perlas Dispersas',
        idCategoria: poleras.idCategoria,
        material: 'Bordado delicado con perlas',
        tallasDisponibles: ['M', 'L'],
        talla: 'M',
        color: 'Verde Salvia',
        imagen: '/assets/poleras/15_polera_perlas_dispersas_verde_salvia.jpg',
        variantes: [
          { color: 'Verde Salvia', colorHex: '#7E9481', imagen: '/assets/poleras/15_polera_perlas_dispersas_verde_salvia.jpg', stock: 5 },
          { color: 'Morado Uva', colorHex: '#5E3A66', imagen: '/assets/poleras/16_polera_perlas_dispersas_morado_uva.jpg', stock: 6 },
        ],
        precioCompra: 72,
        precioVenta: 115,
        stock: 11,
        stockMinimo: 4,
      },
      {
        codigo: 'POL-GUI-07',
        nombre: 'Polera Encaje Guipur',
        idCategoria: poleras.idCategoria,
        material: 'Diseño completo en guipur',
        tallasDisponibles: ['Estándar', 'M'],
        talla: 'M',
        color: 'Blanca',
        imagen: '/assets/poleras/09_polera_guipur_blanca.jpg',
        variantes: [
          { color: 'Blanca', colorHex: '#F4F4F4', imagen: '/assets/poleras/09_polera_guipur_blanca.jpg', stock: 2 },
          { color: 'Negra', colorHex: '#222222', imagen: '/assets/poleras/10_polera_guipur_negra.jpg', stock: 1 },
        ],
        precioCompra: 78,
        precioVenta: 125,
        stock: 3,
        stockMinimo: 4,
      },
      {
        codigo: 'POL-PED-08',
        nombre: 'Polera Pedrería Premium',
        idCategoria: poleras.idCategoria,
        material: 'Pedrería artesanal de gala',
        tallasDisponibles: ['M', 'L'],
        talla: 'L',
        color: 'Fucsia',
        imagen: '/assets/poleras/11_polera_pedreria_fucsia.jpg',
        variantes: [
          { color: 'Fucsia', colorHex: '#B9295B', imagen: '/assets/poleras/11_polera_pedreria_fucsia.jpg', stock: 5 },
          { color: 'Azul Rey', colorHex: '#24468E', imagen: '/assets/poleras/12_polera_pedreria_azul_rey.jpg', stock: 4 },
        ],
        precioCompra: 82,
        precioVenta: 130,
        stock: 9,
        stockMinimo: 4,
      },
    ];

    for (const p of catalogo) {
      await this.prendaRepo.save(this.prendaRepo.create(p));
    }
  }
}
