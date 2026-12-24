<script setup lang="ts">
import { faqGroups } from '~/utils/content'

useSeoMeta({ title: 'Sıkça sorulan sorular', description: 'Siparişler, iadeler, servis ve ürün bakımı hakkında sıkça sorulan sorular.' })
useHead({
  script: [
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faqGroups.flatMap((g) => g.items).map((i) => ({ '@type': 'Question', name: i.q, acceptedAnswer: { '@type': 'Answer', text: i.a } })),
      }),
    },
  ],
})
</script>

<template>
  <StaticPage title="Sıkça sorulan sorular" :crumbs="[{ label: 'Destek', to: '/support' }, { label: 'Sıkça sorulan sorular' }]">
    <template #wide><FaqSection :groups="faqGroups" /></template>
  </StaticPage>
</template>
