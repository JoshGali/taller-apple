<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <title>Orden #{{ $orden->id }}</title>
    <style>
        body {
            font-family: DejaVu Sans, sans-serif;
            font-size: 12px;
        }
        h1 {
            text-align: center;
        }
        table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 15px;
        }
        th, td {
            border: 1px solid #000;
            padding: 6px;
            text-align: left;
        }
        th {
            background: #eee;
        }
        .total {
            text-align: right;
            font-size: 14px;
            font-weight: bold;
        }
    </style>
</head>
<body>

<h1>Orden de Servicio</h1>

<p><strong>Orden ID:</strong> {{ $orden->id }}</p>
<p><strong>Cliente:</strong> {{ $orden->cliente->nombre }}</p>
<p><strong>Vendedor:</strong> {{ $orden->vendedor->nombre }}</p>
<p><strong>Estado:</strong> {{ strtoupper($orden->estado) }}</p>

<table>
    <thead>
        <tr>
            <th>Descripción</th>
            <th>Cantidad</th>
            <th>Precio unitario</th>
            <th>Subtotal</th>
        </tr>
    </thead>
    <tbody>
        @foreach($orden->detalles as $detalle)
        <tr>
            <td>{{ $detalle->descripcion }}</td>
            <td>{{ $detalle->cantidad }}</td>
            <td>${{ number_format($detalle->precio_unitario, 2) }}</td>
            <td>${{ number_format($detalle->subtotal, 2) }}</td>
        </tr>
        @endforeach
    </tbody>
</table>

<p class="total">
    TOTAL: ${{ number_format($orden->total, 2) }}
</p>

</body>
</html>
