pipeline {
    agent any
    triggers {
        githubPush()
    }
    environment {
        SERVER = 'stagedev'
        NAME_REPO = 'whtsbt-dashboard'
        BRANCH_NAME = 'stage-dev'
        IMAGE_NAME = 'front-dashboard'
        CONTAINER_NAME = 'front-app-dashboard'
        REMOTE_PORT = '22'
        REMOTE_PATH = '/home/stagedev/deploy/'
        PAGE_PATH="/home/stagedev/srv-nginx-whtsbt/nginx/html/panel"
        REMOTE_SERVER = '192.168.1.98'
        REMOTE_USER = 'stagedev'
        SSH_CREDENTIALS_ID = 'SSH-DEVST'
    }
    stages {
        stage('Limpieza del Workspace') {
            steps {
                cleanWs()
            }
        }
        stage('Checkout') {
            steps {
                script {
                    git branch: "${BRANCH_NAME}", credentialsId: "USER_GH", url: "https://github.com/WhatsBotSm/${NAME_REPO}"
                }
            }
        }
        stage('Empaquetar') {
            steps {
                script {
                    sh """
                        echo "Creando el archivo tar para ${NAME_REPO}..."
                        # Empaquetar solo el contenido del repo (el workspace actual)
                        tar -czf ../${NAME_REPO}.tar.gz -C . .
                    """
                }
            }
        }
        stage('Validar creación del archivo tar') {
            steps {
                script {
                    def fileExists = sh(script: "test -f ../${NAME_REPO}.tar.gz && echo 'exists' || echo 'not found'", returnStdout: true).trim()
                    if (fileExists == "not found") {
                        error "El archivo tar no se ha creado. Verifica los errores en la etapa de empaquetado."
                    }
                }
            }
        }
        stage('Enviar a servidor remoto') {
            steps {
                script {
                    withCredentials([sshUserPrivateKey(credentialsId: SSH_CREDENTIALS_ID, keyFileVariable: 'SSH_KEY')]) {
                        sh """
                            ssh -i "\$SSH_KEY" -o StrictHostKeyChecking=no -p ${REMOTE_PORT} ${REMOTE_USER}@${REMOTE_SERVER} "mkdir -p ${REMOTE_PATH}"
                            scp -i "\$SSH_KEY" -P ${REMOTE_PORT} ../${NAME_REPO}.tar.gz ${REMOTE_USER}@${REMOTE_SERVER}:${REMOTE_PATH}
                        """
                    }
                }
            }
        }
        stage('Despliegue en servidor remoto') {
			steps {
				script {
				    def imageName = "${IMAGE_NAME}:${BRANCH_NAME}"
                    def containerName = "${CONTAINER_NAME}-${BRANCH_NAME}"
					// Definición de variables
					def envVars = "${REMOTE_PATH}${NAME_REPO}/.env.dev"

					// Comandos SSH a ejecutar
					def sshCommands = """
						echo "Configurando el entorno para npm..."
                        export PATH=\$PATH:/home/stagedev/.nvm/versions/node/v20.18.0/bin
                        mkdir -p ${REMOTE_PATH}${NAME_REPO}
                        echo "Comprobación de la existencia del archivo tar.gz..."
						if [ -f ${REMOTE_PATH}${NAME_REPO}.tar.gz ]; then
							echo "Extrayendo el archivo ${NAME_REPO}.tar.gz..."
							tar -xzf ${REMOTE_PATH}${NAME_REPO}.tar.gz -C ${REMOTE_PATH}${NAME_REPO}
							
							rm -f ${REMOTE_PATH}${NAME_REPO}.tar.gz
							
							echo "Verificando el directorio de destino..."
							if [ ! -d ${REMOTE_PATH}${NAME_REPO} ]; then
								echo "Error: El directorio ${REMOTE_PATH}${NAME_REPO} no se creó. Saliendo..."
								exit 1
							fi
					
							echo "Copiando ${envVars} a .env..."
							cp ${envVars} ${REMOTE_PATH}${NAME_REPO}/.env
							echo ".env.stage copiado a .env."
						else
							echo "El archivo tar.gz no existe. Saliendo..."
							exit 1
						fi
					
						echo "Construcción y ejecución del repo ${REMOTE_PATH}${NAME_REPO}..."
						cd ${REMOTE_PATH}${NAME_REPO} || exit 1

						npm i
						npm run build

				        echo "Limpiando panel (excepto sw)..."
						find ${PAGE_PATH} -mindepth 1 -maxdepth 1 ! -name sw -exec rm -rf {} +

						echo "Copiando archivos construidos a la carpeta de nginx..."
						cp -r ./dist/* ${PAGE_PATH}/

						echo "Aplicando reinicio de nginx..."
						docker exec nginx-proxy nginx -s reload
					"""
					
					// Ejecución del comando SSH
					withCredentials([sshUserPrivateKey(credentialsId: SSH_CREDENTIALS_ID, keyFileVariable: 'SSH_KEY')]) {
                        sh """
						ssh -i "\$SSH_KEY" -o StrictHostKeyChecking=no -p ${REMOTE_PORT} ${REMOTE_USER}@${REMOTE_SERVER} << 'EOF'
						${sshCommands}
                        """
                    }
				}
			}
		}
    }
}
