import { describe, test, expect, vi, beforeEach, afterEach } from "vitest"
import userEvent from "@testing-library/user-event";
import { render, screen } from "@testing-library/react";
import App from './App'

describe ('App del CRM Atlantic City',()=>{
  beforeEach(()=>{
    localStorage.clear();
    vi.stubGlobal('fetch', vi.fn());
  });
  afterEach(()=>{
    vi.unstubAllGlobals();
  })

  test('muestra el formulario de inicio de sesion', async()=>{
    render(<App />);

    expect(screen.getByText(/CRM Atlantic City/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Usuario')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Contrasena')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /iniciar sesion/i })).toBeInTheDocument();
  });

  test('inicia sesion y muestra el dashboard', async()=>{
    const user = userEvent.setup();
    fetch.mockResolvedValueOnce({
        ok: true,
        json: async()=>({ok:true, data:{ nombre: 'Admin Atlantic City' }})
    }).mockResolvedValueOnce({
        ok: true,
        json: async()=>({ok:true, data:{
            totalClientes: 8,
            totalPromociones: 4,
            incidenciasAbiertas: 3,
            visitasMes: 106,
            porNivel: { Oro: 2, Plata: 3, Bronce: 3 }
        }})
    });

    render(<App />);
    await user.type(screen.getByPlaceholderText('Usuario'), 'admin');
    await user.type(screen.getByPlaceholderText('Contrasena'), 'admin123');
    await user.click(screen.getByRole('button', { name: /iniciar sesion/i }));

    expect(await screen.findByText('Clientes por nivel')).toBeInTheDocument();
    expect(screen.getByText('Admin Atlantic City')).toBeInTheDocument();
    expect(fetch).toHaveBeenCalledWith(expect.stringContaining('/login'), expect.anything());
    expect(fetch).toHaveBeenCalledWith(expect.stringContaining('/dashboard'), expect.anything());
  });
})
