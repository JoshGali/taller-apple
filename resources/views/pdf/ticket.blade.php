<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <title>Ticket Orden #{{ $orden->id }}</title>

    <style>
        body {
            font-family: DejaVu Sans, sans-serif;
            font-size: 12px;
        }

        h2, h3 {
            text-align: center;
            margin: 0;
        }

        table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 10px;
        }

        th, td {
            border-bottom: 1px solid #ccc;
            padding: 5px;
            text-align: left;
        }

        th {
            background: #f0f0f0;
        }

        .total {
            text-align: right;
            font-size: 14px;
            margin-top: 10px;
            font-weight: bold;
        }

        .footer {
            text-align: center;
            margin-top: 20px;
            font-size: 11px;
        }
    </style>
</head>
<body>

    <h2>Taller Apple</h2>
    <h3>Ticket de Orden</h3>

    <p>
        <strong>Orden:</strong> #{{ $orden->id }}<br>
        <strong>Cliente:</strong>
        {{ optional($orden->cliente)->nombre ?? 'Cliente no registrado' }}<br>
        <strong>Fecha:</strong> {{ $orden->created_at->format('d/m/Y H:i') }}
    </p>

    <table>
        <thead>
            <tr>
                <th>Pieza</th>
                <th>Cant.</th>
                <th>Precio</th>
                <th>Subtotal</th>
            </tr>
        </thead>
        <tbody>
            @foreach ($orden->detalles as $d)
                <tr>
                    <td>{{ optional($d->pieza)->nombre ?? 'Pieza no disponible' }}</td>
                    <td>{{ $d->cantidad }}</td>
                    <td>${{ number_format($d->precio_unitario, 2) }}</td>
                    <td>${{ number_format($d->subtotal, 2) }}</td>
                </tr>
            @endforeach
        </tbody>
    </table>

    <div class="total">
        Total: ${{ number_format($orden->total, 2) }}
    </div>

    <div class="footer">
        Gracias por su preferencia
    </div>

</body>
</html>
