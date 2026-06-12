# Mini Billetera Virtual Segura

Stack: Java Spring Boot + XAMPP MySQL + frontend HTML/JS.

## Cómo levantar
1. Abrir XAMPP y activar MySQL.
2. Entrar a phpMyAdmin y ejecutar `database/schema.sql`.
3. Entrar a `backend` y ejecutar `run.bat` o `mvn spring-boot:run`.
4. Abrir `frontend/index.html` con Live Server.

## Protecciones implementadas
- BCrypt: las contraseñas se guardan en `password_hash`, nunca en texto plano.
- Prepared statements: todas las consultas usan `JdbcTemplate` con `?`.
- JWT: el login devuelve token firmado, enviado con `Authorization: Bearer`.
- Validación servidor: email, password, monto positivo, destinatario existente.
- Roles: `/api/admin/**` exige rol `ADMIN`.
- Aislamiento: `/api/account/balance` e `/history` usan el id del token, no IDs de URL.
- Transacciones: transferencia y top-up usan `TransactionTemplate`; si algo falla, rollback.
- Concurrencia: `SELECT ... FOR UPDATE` bloquea filas del emisor/receptor.
- CORS: orígenes permitidos por variable `CORS_ORIGINS`, sin `*`.
- Secretos: `JWT_SECRET`, `DB_URL`, `DB_USER`, `DB_PASS` se leen de entorno; `.env` está en `.gitignore`.
- Historial inmutable: triggers SQL bloquean UPDATE y DELETE sobre `transferencias`.
- Rate limiting: `/login` máximo 5 intentos cada 15 minutos; `/transfer` máximo 1 por segundo.

## Demos sugeridas
Crear ana, bruno y admin. Ver saldos iniciales 1000. Transferir 200 de ana a bruno. Probar auto-transferencia, saldo insuficiente, monto negativo y bloqueo del panel admin para usuario común.
