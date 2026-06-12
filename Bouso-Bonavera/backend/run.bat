@echo off
set DB_URL=jdbc:mysql://localhost:3306/billetera_segura?serverTimezone=UTC^&useSSL=false^&allowPublicKeyRetrieval=true
set DB_USER=root
set DB_PASS=
set JWT_SECRET=clave-super-secreta-de-prueba-cambiar-en-produccion-123456
set CORS_ORIGINS=http://127.0.0.1:5500,http://localhost:5500,null
mvn spring-boot:run
pause
