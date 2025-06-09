const { createLogger, format, transports } = require('winston');
const { combine, timestamp, printf } = format;
const DailyRotateFile = require('winston-daily-rotate-file');

const logFormat = printf(({ level, message, timestamp }) => {
    return `${timestamp} ${level}: ${message}`;
});

const logger = createLogger({
    format: combine(
        timestamp(),
        logFormat
    ),
    transports: [
        new transports.Console(),  // Logs en la consola
        new DailyRotateFile({
            filename: 'logs/application-%DATE%.log',  // Nombre de archivo con patrón de fecha
            datePattern: 'YYYY-MM-DD',  // Patrón de fecha
            maxFiles: '7d',  // Mantener logs por 7 días
            zippedArchive: true  // Comprimir archivos antiguos
        })
    ]
});

module.exports = logger;
