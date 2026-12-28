import {sharedCopySchema} from './shared-copy.mjs'
import {brandPageSchema} from './brand-pages.mjs'
import {builderCommonSchema} from './builder-common.mjs'
import {builderBrandsSchema} from './builder-brands.mjs'
import {franchiseNewsSchema} from './franchise-news-headings.mjs'
import {franchiseFaqSchema} from './franchise-faq.mjs'
import {franchiseSupportSchema} from './franchise-support.mjs'
import {franchiseMarketingSchema} from './franchise-marketing.mjs'
import {franchiseInvitationSchema,franchiseInvitationDocument,franchiseInvitationTitleField} from './franchise-invitation.mjs'
import {franchiseAdvantagesSchema,franchiseAdvantagesDocument,franchiseAdvantageHeadingFields} from './franchise-advantages.mjs'
import {franchisePartnersSchema} from './franchise-partners.mjs'
import { homeHeroSchema } from './hero-media.mjs'
import { homeGallerySchema, customCasesSchema } from './gallery-cases.mjs'
import { builderSeriesSchema } from './builder-series.mjs'
import { kitchenSeriesHeroSchema } from './kitchen-series-hero.mjs'
import { homeHeadingSchema } from './home-headings.mjs'
import { pageDestinationSchema } from './page-destinations.mjs'

import { breadcrumbSchema } from './page-breadcrumbs.mjs'
import { builderStrengthsSchema } from './builder-strengths.mjs'
import { builderHomeOneSchema } from './builder-home-one.mjs'
import { builderAppointmentSchema } from './builder-appointment.mjs'
import { builderCatalogueSchema } from './builder-catalogue.mjs'
import { serviceHeadingSchema } from './service-headings.mjs'
import { productCatalogueSchema } from './product-catalogue.mjs'
import { knowledgeListSchema } from './knowledge-list-heading.mjs'
import { knowledgeRelatedSchema } from './knowledge-related.mjs'
import { systemCabinetSectionsSchema } from './system-cabinet-sections.mjs'
import {headerSubmenuSchema} from './header-submenus.mjs'
import {articleTablesSchema} from './article-tables.mjs'
import {newsOverviewSchema} from './news-categories.mjs'
import {caseEditingSchema} from './case-editing.mjs'
import {articleUrlSchema} from './article-urls.mjs'

export function documentSchema(id, schema) {
  if(id==='site-visuals'){
    const video={type:'string',format:'url'}
    schema={...schema,fields:{pavilionVideoId:{type:'string',format:'youtube',label:'集團品牌館 YouTube 影片 ID'},...schema.fields,brandVideoSrc:{...video,...schema.fields.brandVideoSrc},serviceVideoSrc:{...video,...schema.fields.serviceVideoSrc}}}
  }
  for (const extend of [brandPageSchema,builderCommonSchema,builderBrandsSchema,homeHeroSchema, homeGallerySchema, builderSeriesSchema, kitchenSeriesHeroSchema, customCasesSchema, homeHeadingSchema, pageDestinationSchema, breadcrumbSchema, builderStrengthsSchema, builderHomeOneSchema, builderAppointmentSchema, builderCatalogueSchema, productCatalogueSchema, serviceHeadingSchema, franchisePartnersSchema, franchiseAdvantagesSchema, franchiseInvitationSchema, franchiseMarketingSchema, franchiseSupportSchema, franchiseFaqSchema, franchiseNewsSchema]) {
    schema = extend(id, schema)
  }
  schema = caseEditingSchema(id,schema)
  schema = sharedCopySchema(id, schema)
  return articleUrlSchema(id,headerSubmenuSchema(id,articleTablesSchema(id,systemCabinetSectionsSchema(id,newsOverviewSchema(id,knowledgeRelatedSchema(id,knowledgeListSchema(id,schema)))))))
}
