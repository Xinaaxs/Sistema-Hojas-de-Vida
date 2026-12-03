
import { useState } from "react";
import { iniciarSesion, registroUsuario } from "../../services/api";

function NavigatorLogin({onlogin}){

    //estado del formulario
    const [correo,setCorreo] = useState("");
    const [password,setPassword] = useState("");

    //estados del registro
    const [modoRegistro,setModoRegistro] = useState(false);
    const [nombre,setNombre] = useState("");
    const [confirmarPassword,setConfirmarPassword] = useState("");

    //estado para controlar los procesos
    const [error,setError] = useState("");
    const [cargando,setCargando] = useState(false);
    const [mensaje,setMensaje] = useState("");

    //Cambiar entre inicio de sesión y registro
    const cambiarModo = (registro) => {
        setModoRegistro(registro);
        setError("");
        setMensaje("");
        setPassword("");
        setConfirmarPassword("");
    };

    const manejarLogin = async (e) => {
        //evitar que el formulario recargue la pagina
        e.preventDefault();
        setError("");
        setMensaje("");
        setCargando(true);

        try{
            //enviar los datos a Flask
            const respuesta = await iniciarSesion({
                correo: correo.trim().toLowerCase(),
                password: password
            });

            onlogin(respuesta.usuario);

        }catch(error){
            setError(error.message);

        }finally{
            setCargando(false);
        }
    };

    //Registrar un nuevo usuario
    const manejarRegistro = async (e) => {
        e.preventDefault();
        setError("");
        setMensaje("");

        const nombreLimpio = nombre.trim();
        const correoLimpio = correo.trim().toLowerCase();

        //Validar campos obligatorios
        if (!nombreLimpio || !correoLimpio ||
            !password.trim() || !confirmarPassword) {

            setError("Todos los campos son obligatorios.");
            return;
        }

        //Validar longitud de contraseña
        if (password.length < 8) {
            setError("La contraseña debe tener mínimo 8 caracteres.");
            return;
        }

        //Validar que las contraseñas coincidan
        if (password !== confirmarPassword) {
            setError("Las contraseñas no coinciden.");
            return;
        }

        setCargando(true);

        try{
            //Enviar los datos a Flask
            const respuesta = await registroUsuario({
                nombre: nombreLimpio,
                correo: correoLimpio,
                password: password
            });

            setMensaje(respuesta.mensaje ||
                "Cuenta creada correctamente. Ahora puedes iniciar sesión.");

            setNombre("");
            setPassword("");
            setConfirmarPassword("");
            setModoRegistro(false);

        }catch(error){
            setError(error.message);

        }finally{
            setCargando(false);
        }
    };

    return(
        <div className="login-container">

            <div className={`login-card ${modoRegistro ? "registro" : ""}`}>

                <h2>
                    {modoRegistro
                        ? "Crear cuenta de aprendiz"
                        : "Inicio de sesión"}
                </h2>

                <p className="login-subtitulo">
                    {modoRegistro
                        ? "Completa tus datos para registrarte"
                        : "Sistema de Hojas de Vida"}
                </p>

                <form
                    className="login-formulario"
                    onSubmit={modoRegistro
                        ? manejarRegistro
                        : manejarLogin}
                >

                    {modoRegistro && (
                        <div className="form-group">
                            <label>Nombre completo</label>

                            <input
                                type="text"
                                value={nombre}
                                onChange={(e)=>
                                    setNombre(e.target.value)
                                }
                                maxLength={100}
                                required
                            />
                        </div>
                    )}

                    <div className="form-group">
                        <label>Correo electrónico</label>

                        <input
                            type="email"
                            value={correo}
                            onChange={(e)=>
                                setCorreo(e.target.value)
                            }
                            maxLength={150}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Contraseña</label>

                        <input
                            type="password"
                            value={password}
                            onChange={(e)=>
                                setPassword(e.target.value)
                            }
                            required
                        />
                    </div>

                    {modoRegistro && (
                        <div className="form-group">
                            <label>Confirmar contraseña</label>

                            <input
                                type="password"
                                value={confirmarPassword}
                                onChange={(e)=>
                                    setConfirmarPassword(e.target.value)
                                }
                                required
                            />
                        </div>
                    )}

                    {modoRegistro && (
                        <p className="login-nota">
                            La contraseña debe tener mínimo 8 caracteres.
                        </p>
                    )}

                    {error && (
                        <p className="login-mensaje error">
                            {error}
                        </p>
                    )}

                    {mensaje && (
                        <p className="login-mensaje exito">
                            {mensaje}
                        </p>
                    )}

                    <button type="submit" disabled={cargando}>
                        {cargando
                            ? modoRegistro
                                ? "Registrando..."
                                : "Validando..."
                            : modoRegistro
                                ? "Crear cuenta"
                                : "Ingresar"}
                    </button>

                    <div className="login-enlace">

                        {modoRegistro
                            ? "¿Ya tienes una cuenta? "
                            : "¿No tienes una cuenta? "}

                        <button
                            type="button"
                            disabled={cargando}
                            onClick={()=>
                                cambiarModo(!modoRegistro)
                            }
                        >
                            {modoRegistro
                                ? "Inicia sesión"
                                : "Regístrate"}
                        </button>

                    </div>

                </form>

            </div>

        </div>
    );
}

export default NavigatorLogin;
