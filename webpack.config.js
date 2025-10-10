const Encore = require('@symfony/webpack-encore');

Encore
    .setOutputPath('public/build/')
    .setPublicPath('/build')
    .enableReactPreset()
    .addEntry('app', './assets/app.js')
    .addEntry('register', './assets/register.jsx')
    .addEntry('trackList', './assets/trackList.jsx')
    .addEntry('personal_best_ajouter', './assets/personalBestAjouter.jsx')
    .addEntry('compareTimes', './assets/compareTimes.jsx')
    .addEntry('userDashboard', './assets/userDashboard.jsx')
    .addEntry('trackDashboard', './assets/trackDashboard.jsx')
    .addEntry('adminPersonalBestList', './assets/pbListAdmin.jsx')
    .addEntry('adminUserList', './assets/userListAdmin.jsx')
    .enableSingleRuntimeChunk()
    .enableSourceMaps(!Encore.isProduction())
    .enableVersioning(Encore.isProduction())
;

module.exports = Encore.getWebpackConfig();