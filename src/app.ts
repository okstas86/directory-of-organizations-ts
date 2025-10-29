import type { Organization } from './types'

let organizations: Organization[] = []
let currentId = 1
let editingId: number | null = null


const PAGE_SIZE = 5
let currentPage = 1
let sortField: 'name' | 'director' | null = null
let sortDir: 'asc' | 'desc' = 'asc'


const orgTable = document.querySelector<HTMLTableElement>('#orgTable tbody')!
const searchInput = document.getElementById('search') as HTMLInputElement
const addBtn = document.getElementById('addBtn')!
const modal = document.getElementById('modal')!
const modalTitle = document.getElementById('modalTitle')!
const orgForm = document.getElementById('orgForm') as HTMLFormElement
const cancelBtn = document.getElementById('cancelBtn')!
const saveBtn = document.getElementById('saveBtn') as HTMLButtonElement
const paginationContainer = document.getElementById('pagination')!


const nameInput = document.getElementById('name') as HTMLInputElement
const directorInput = document.getElementById('director') as HTMLInputElement
const phoneInput = document.getElementById('phone') as HTMLInputElement
const cityInput = document.getElementById('city') as HTMLInputElement
const streetInput = document.getElementById('street') as HTMLInputElement
const houseInput = document.getElementById('house') as HTMLInputElement

console.log('Elements initialized')


function checkFormValidity() {
  const valid = !!(
    nameInput.value.trim() &&
    directorInput.value.trim() &&
    phoneInput.value.trim() &&
    cityInput.value.trim() &&
    streetInput.value.trim() &&
    houseInput.value.trim()
  )
  saveBtn.disabled = !valid
}

function openModal(editOrg?: Organization) {
  modal.classList.remove('hidden')

  if (editOrg) {
    modalTitle.textContent = 'Редактировать организацию'
    editingId = editOrg.id
    nameInput.value = editOrg.name
    directorInput.value = editOrg.director
    phoneInput.value = editOrg.phone
    cityInput.value = editOrg.address.city
    streetInput.value = editOrg.address.street
    houseInput.value = editOrg.address.house
  } else {
    modalTitle.textContent = 'Добавить организацию'
    editingId = null
    orgForm.reset()
  }
  checkFormValidity()
 
  nameInput.focus()
}


function closeModal() {
  modal.classList.add('hidden')
  orgForm.reset()
  editingId = null
  checkFormValidity()
}


function cmp(a: string, b: string) {
  return a.localeCompare(b, undefined, { sensitivity: 'base' })
}


function renderTable() {
  const query = searchInput.value.trim().toLowerCase()


  let filtered = organizations.filter(o =>
    o.director.toLowerCase().includes(query)
  )


if (sortField) {
  const field: keyof Organization = sortField 

  organizations.sort((a, b) => {
    const av = (a[field] as string) || ''
    const bv = (b[field] as string) || ''
    return av.localeCompare(bv)
  })
}

  const totalItems = filtered.length
  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE))
  if (currentPage > totalPages) currentPage = totalPages
  const start = (currentPage - 1) * PAGE_SIZE
  const pageSlice = filtered.slice(start, start + PAGE_SIZE)

 
  orgTable.innerHTML = pageSlice.map(o => `
    <tr data-id="${o.id}" class="hover:bg-blue-50 cursor-pointer">
      <td>${escapeHtml(o.name)}</td>
      <td>${escapeHtml(o.director)}</td>
      <td>${escapeHtml(o.phone)}</td>
      <td>г. ${escapeHtml(o.address.city)}, ул. ${escapeHtml(o.address.street)}, д. ${escapeHtml(o.address.house)}</td>
      <td class="text-center">
        <button class="editBtn" data-id="${o.id}" title="Редактировать">✎</button>
        <button class="deleteBtn" data-id="${o.id}" title="Удалить">×</button>
      </td>
    </tr>
  `).join('')

  renderPagination(totalPages)
}


function renderPagination(totalPages: number) {
  if (!paginationContainer) return
  paginationContainer.innerHTML = ''

  const createBtn = (text: string, disabled = false, onClick?: () => void) => {
    const btn = document.createElement('button')
    btn.type = 'button'
    btn.textContent = text
    btn.disabled = disabled
    btn.className = 'page-btn'
    btn.addEventListener('click', () => onClick && onClick())
    return btn
  }


  paginationContainer.appendChild(createBtn('Prev', currentPage === 1, () => {
    if (currentPage > 1) currentPage--, renderTable()
  }))


  const MAX_VISIBLE = 7
  let start = 1
  let end = totalPages
  if (totalPages > MAX_VISIBLE) {
    const half = Math.floor(MAX_VISIBLE / 2)
    start = Math.max(1, currentPage - half)
    end = start + MAX_VISIBLE - 1
    if (end > totalPages) {
      end = totalPages
      start = end - MAX_VISIBLE + 1
    }
  }
  for (let p = start; p <= end; p++) {
    const btn = createBtn(String(p), false, () => {
      currentPage = p
      renderTable()
    })
    if (p === currentPage) {
      btn.disabled = true
      btn.classList.add('active-page')
    }
    paginationContainer.appendChild(btn)
  }


  paginationContainer.appendChild(createBtn('Next', currentPage === totalPages, () => {
    if (currentPage < totalPages) currentPage++, renderTable()
  }))
}


function escapeHtml(str: string) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}


orgTable.parentElement!.addEventListener('click', (e) => {
  const target = e.target as HTMLElement

 
  if (target.classList.contains('deleteBtn')) {
    e.stopPropagation()
    const id = parseInt(target.getAttribute('data-id')!, 10)
    organizations = organizations.filter(o => o.id !== id)
    
    const totalAfter = organizations.filter(o =>
      o.director.toLowerCase().includes(searchInput.value.trim().toLowerCase())
    ).length
    const totalPagesAfter = Math.max(1, Math.ceil(totalAfter / PAGE_SIZE))
    if (currentPage > totalPagesAfter) currentPage = totalPagesAfter
    renderTable()
    return
  }

 
  if (target.classList.contains('editBtn')) {
    e.stopPropagation()
    const id = parseInt(target.getAttribute('data-id')!, 10)
    const org = organizations.find(o => o.id === id)
    if (org) openModal(org)
    return
  }

 
  const row = target.closest('tr')
  if (!row) return
  const idAttr = row.getAttribute('data-id')
  if (!idAttr) return
  const id = parseInt(idAttr, 10)
  const org = organizations.find(o => o.id === id)
  if (org) openModal(org)
})


addBtn.addEventListener('click', () => {
  openModal()
})
cancelBtn.addEventListener('click', () => {
  closeModal()
})
searchInput.addEventListener('input', () => {
  currentPage = 1
  renderTable()
})


const inputs: HTMLInputElement[] = [nameInput, directorInput, phoneInput, cityInput, streetInput, houseInput]
inputs.forEach((input) =>
  input.addEventListener('input', () => {
    checkFormValidity()
  })
)


orgForm.addEventListener('submit', e => {
  e.preventDefault()

  const org: Organization = {
    id: editingId !== null ? editingId : currentId++,
    name: nameInput.value.trim(),
    director: directorInput.value.trim(),
    phone: phoneInput.value.trim(),
    address: {
      city: cityInput.value.trim(),
      street: streetInput.value.trim(),
      house: houseInput.value.trim()
    }
  }

  if (editingId !== null) {
    organizations = organizations.map(o => o.id === editingId ? org : o)
  } else {
    organizations.push(org)
  }

  closeModal()
  renderTable()
})


document.querySelectorAll<HTMLTableCellElement>('th[data-sort]').forEach(th => {
  th.addEventListener('click', () => {
    const field = th.getAttribute('data-sort') as 'name' | 'director'
    if (sortField === field) {
      
      sortDir = sortDir === 'asc' ? 'desc' : 'asc'
    } else {
      sortField = field
      sortDir = 'asc'
    }
    
    document.querySelectorAll('th[data-sort]').forEach(x => x.classList.remove('sort-asc', 'sort-desc'))
    th.classList.add(sortDir === 'asc' ? 'sort-asc' : 'sort-desc')

    
    currentPage = 1
    renderTable()
  })
})


function seedSample() {
  const samples: Organization[] = [
    {
      id: currentId++,
      name: 'ООО "Вектор"',
      director: 'Иванов И.И.',
      phone: '+7 000 123 45 67',
      address: { city: 'Москва', street: 'Ленина', house: '1' }
    },
    {
      id: currentId++,
      name: 'ИП Сидоров С.С.',
      director: 'Сидоров С.С.',
      phone: '+7 000 56 78 99',
      address: { city: 'Санкт-Петербург', street: 'Невский пр.', house: '2' }
    },
    {
      id: currentId++,
      name: 'ООО Ромашка',
      director: 'Петров П.П.',
      phone: '+7 111 222 33 44',
      address: { city: 'Казань', street: 'Пушкина', house: '10' }
    }
  ]
  organizations = samples
}


document.addEventListener('DOMContentLoaded', () => {
  seedSample()
  renderTable()
  checkFormValidity()
})
