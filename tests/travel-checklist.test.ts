import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import TravelChecklist from '../app/components/TravelChecklist.vue'

describe('travel checklist', () => {
  it('lets a traveler add a personal item to the checklist', async () => {
    const checklist = mount(TravelChecklist)
    const form = checklist.get('form')
    const field = form.get('input[type="text"]')

    expect(form.text()).toContain('Personal item')

    await field.setValue('  Travel adapter  ')
    await form.trigger('submit')

    expect(checklist.findAll('li').map(item => item.text().trim())).toEqual([
      'Travel documents',
      'Phone charger',
      'Medication',
      'Clothes',
      'Travel adapter'
    ])
    expect(checklist.text()).toContain('0 of 5 packed')
    expect(checklist.get('progress').attributes('max')).toBe('5')
    expect(checklist.findAll('input[type="checkbox"]').at(-1)?.element.checked).toBe(false)
  })

  it('prevents adding a blank or whitespace-only item', async () => {
    const checklist = mount(TravelChecklist)
    const form = checklist.get('form')
    const field = form.get('input[type="text"]')
    const addButton = form.get('button')

    expect(addButton.attributes('disabled')).toBeDefined()

    await field.setValue('   ')
    expect(addButton.attributes('disabled')).toBeDefined()

    await form.trigger('submit')

    expect(checklist.findAll('li')).toHaveLength(4)
  })

  it('rejects duplicate labels without losing the traveler’s input', async () => {
    const checklist = mount(TravelChecklist)
    const form = checklist.get('form')
    const field = form.get('input[type="text"]')
    const duplicateLabel = '  tRaVeL dOcUmEnTs  '

    await field.setValue(duplicateLabel)
    await form.trigger('submit')

    expect(checklist.findAll('li')).toHaveLength(4)
    expect(checklist.text()).toContain('This item is already on your checklist.')
    expect((field.element as HTMLInputElement).value).toBe(duplicateLabel)

    await field.setValue('Road map')
    expect(checklist.text()).not.toContain('This item is already on your checklist.')
    await form.trigger('submit')

    await field.setValue(' road MAP ')
    await form.trigger('submit')

    expect(checklist.findAll('li')).toHaveLength(5)
    expect(checklist.text()).toContain('This item is already on your checklist.')
  })

  it('limits item labels to 50 characters and shows the live count', async () => {
    const checklist = mount(TravelChecklist)
    const form = checklist.get('form')
    const field = form.get('input[type="text"]')
    const overLimitLabel = 'A'.repeat(51)

    await field.setValue(overLimitLabel)

    expect((field.element as HTMLInputElement).value).toBe('A'.repeat(50))
    expect(form.text()).toContain('50/50')
  })

  it('counts combined emoji as one character when enforcing the label limit', async () => {
    const checklist = mount(TravelChecklist)
    const form = checklist.get('form')
    const field = form.get('input[type="text"]')
    const familyEmoji = '👨‍👩‍👧‍👦'

    await field.setValue(familyEmoji.repeat(51))

    expect((field.element as HTMLInputElement).value).toBe(familyEmoji.repeat(50))
    expect(form.text()).toContain('50/50')
  })

  it('clears and refocuses the field after adding an item', async () => {
    const checklist = mount(TravelChecklist, { attachTo: document.body })
    const form = checklist.get('form')
    const field = form.get('input[type="text"]')
    const addButton = form.get('button')
    const submitButton = addButton.element as HTMLButtonElement

    await field.setValue('Road map')
    submitButton.focus()
    await form.trigger('submit')

    expect((field.element as HTMLInputElement).value).toBe('')
    expect(document.activeElement).toBe(field.element)
    checklist.unmount()
  })

  it('updates progress when an item is checked and unchecked', async () => {
    const checklist = mount(TravelChecklist)

    expect(checklist.text()).toContain('0 of 4 packed')

    const firstItem = checklist.get('input[type="checkbox"]')
    await firstItem.setValue(true)
    expect(checklist.text()).toContain('1 of 4 packed')

    await firstItem.setValue(false)
    expect(checklist.text()).toContain('0 of 4 packed')
  })
})
