import { defineType, defineField } from 'sanity'

export default defineType({
  name: 'gallery',
  title: 'Portfolio Gallery',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Gallery Title',
      type: 'string',
      initialValue: 'Main Portfolio Gallery',
      description: 'Internal label for this gallery document (e.g. Main Portfolio Gallery).',
    }),
    defineField({
      name: 'images',
      title: 'Photos',
      type: 'array',
      description: 'Drag and drop photos here to upload, reorder, or delete.',
      of: [
        {
          type: 'image',
          options: { hotspot: true },
          fields: [
            defineField({
              name: 'alt',
              title: 'Description / Title',
              type: 'string',
              description: 'Short description for accessibility and SEO.',
            }),
            defineField({
              name: 'category',
              title: 'Category',
              type: 'string',
              validation: (Rule) => Rule.required(),
              options: {
                list: [
                  { title: 'Couples', value: 'Couples' },
                  { title: 'Maternity', value: 'Maternity' },
                  { title: 'Graduation', value: 'Graduation' },
                  { title: 'Preschool', value: 'Preschool' },
                ],
                layout: 'radio',
              },
              initialValue: 'Couples',
            }),
          ],
          preview: {
            select: {
              title: 'alt',
              subtitle: 'category',
              media: 'asset',
            },
            prepare({ title, subtitle, media }) {
              return {
                title: title || 'Untitled Photo',
                subtitle: subtitle || 'Uncategorized',
                media,
              }
            },
          },
        },
      ],
      options: { layout: 'grid' },
    }),
  ],
  preview: {
    select: {
      title: 'title',
    },
    prepare({ title }) {
      return {
        title: title || 'Portfolio Gallery',
      }
    },
  },
})
