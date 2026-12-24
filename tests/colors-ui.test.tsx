import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { PreferencesProvider } from '../src/app/Preferences'
import { ColorList } from '../src/features/colors/ColorPages'

describe('color browsing', () => {
  it('filters names without accents and saves the selected color', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter>
        <PreferencesProvider>
          <ColorList />
        </PreferencesProvider>
      </MemoryRouter>,
    )
    await waitFor(() => expect(localStorage.getItem('minolux.favorites')).not.toBeNull())
    await user.type(screen.getByRole('searchbox'), 'reu da')
    expect(screen.getByRole('status')).toHaveTextContent('Hiển thị 1 sắc màu')
    await user.click(screen.getByRole('button', { name: 'Lưu Rêu Đá Vùng Cao' }))
    await waitFor(() =>
      expect(JSON.parse(localStorage.getItem('minolux.favorites') || '{}').value).toEqual([
        'MLX-402',
      ]),
    )
    await user.click(screen.getByRole('checkbox', { name: 'So sánh Rêu Đá Vùng Cao' }))
    expect(screen.getByRole('link', { name: 'So sánh ngay' })).toHaveAttribute(
      'href',
      '/bang-mau/so-sanh?codes=MLX-402',
    )
    await user.click(screen.getByRole('button', { name: 'Xóa bộ lọc' }))
    expect(screen.getByRole('status')).toHaveTextContent('Hiển thị 12 sắc màu')
  })
})
