import {defineConfig, definePlugin} from 'sanity'
import {structureTool, type StructureBuilder} from 'sanity/structure'
import {visionTool} from '@sanity/vision'
import {LaunchIcon} from '@sanity/icons/Launch'
import {StagingPreviewTool} from './components/StagingPreviewTool'
import {schemaTypes} from './schemaTypes'

const carouselList = (
  S: StructureBuilder,
  opts: {id: string; title: string; placement: string; templateId: string},
) =>
  S.documentList()
    .id(opts.id)
    .title(opts.title)
    .filter('_type == "carouselImage" && placement == $placement')
    .params({placement: opts.placement})
    .initialValueTemplates(S.initialValueTemplateItem(opts.templateId))

const sharedConfig = {
  projectId: 'p5zu5azj',

  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title('Konten Website')
          .items([
            S.divider().title('Brand'),
            S.listItem()
              .id('world-item')
              .title('Halaman Brand')
              .schemaType('world')
              .child(
                S.documentTypeList('world')
                  .id('world-list')
                  .title('Halaman Brand')
                  .defaultOrdering([{field: 'order', direction: 'asc'}]),
              ),
            S.listItem()
              .id('brand-nav-item')
              .title('Menu Header BRANDS')
              .schemaType('brandNav')
              .child(S.document().schemaType('brandNav').documentId('brandNav').title('Menu Header BRANDS')),

            S.divider().title('Home'),
            S.listItem()
              .id('home-page-item')
              .title('Teks & Gambar Home')
              .schemaType('homePage')
              .child(S.document().schemaType('homePage').documentId('homePage').title('Teks & Gambar Home')),
            S.listItem()
              .id('home-marquee')
              .title('Galeri Berjalan')
              .schemaType('carouselImage')
              .child(
                carouselList(S, {
                  id: 'home-rolling',
                  title: 'Galeri Berjalan',
                  placement: 'home',
                  templateId: 'carouselImage-home',
                }),
              ),

            S.divider().title('About'),
            S.listItem()
              .id('about-page-item')
              .title('Halaman About')
              .schemaType('aboutPage')
              .child(S.document().schemaType('aboutPage').documentId('aboutPage').title('Halaman About')),

            S.divider().title('Events'),
            S.listItem()
              .id('events-item')
              .title('Daftar Event')
              .schemaType('event')
              .child(S.documentTypeList('event').id('events-list').title('Daftar Event')),
            S.listItem()
              .id('events-page-item')
              .title('Teks Halaman Events')
              .schemaType('eventsPage')
              .child(S.document().schemaType('eventsPage').documentId('eventsPage').title('Teks Halaman Events')),

            S.divider().title('Career'),
            S.listItem()
              .id('career-item')
              .title('Daftar Lowongan')
              .schemaType('career')
              .child(S.documentTypeList('career').id('career-list').title('Daftar Lowongan')),
            S.listItem()
              .id('career-page-item')
              .title('Teks Halaman Career')
              .schemaType('careerPage')
              .child(S.document().schemaType('careerPage').documentId('careerPage').title('Teks Halaman Career')),
          ]),
    }),
  ],

  schema: {
    types: schemaTypes,
    templates: [
      {
        id: 'carouselImage-home',
        title: 'Home Page — Rolling Gallery Image',
        schemaType: 'carouselImage',
        value: {placement: 'home', active: true, order: 100},
      },
      {
        id: 'brandNav-default',
        title: 'BRANDS Dropdown',
        schemaType: 'brandNav',
        value: {seeAllLabel: 'See All Brands →', emptyLabel: 'Hover a brand', rows: []},
      },
    ],
  },
}

const stagingPreviewPlugin = definePlugin({
  name: 'staging-preview',
  tools: [
    {
      name: 'staging-preview',
      title: 'Lihat Staging',
      icon: LaunchIcon,
      component: StagingPreviewTool,
    },
  ],
})

export default defineConfig([
  {
    ...sharedConfig,
    name: 'default',
    title: 'Samsara Group',
    dataset: 'production',
    basePath: '/production',
  },
  {
    ...sharedConfig,
    name: 'staging',
    title: 'Samsara Group (Staging)',
    dataset: 'staging',
    basePath: '/staging',
    // Vision lets a signed-in editor run arbitrary GROQ, including against
    // drafts, so it stays out of the production workspace and lives here only.
    plugins: [...sharedConfig.plugins, visionTool(), stagingPreviewPlugin()],
  },
])
