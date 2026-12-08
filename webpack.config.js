import Encore from '@symfony/webpack-encore';

if (!Encore.isRuntimeEnvironmentConfigured()) {
    Encore.configureRuntimeEnvironment(process.env.NODE_ENV || 'dev');
}

Encore
    .setOutputPath('public/build/')
    .setPublicPath(Encore.isProduction() ? '/mariokartworld/public/build/' : '/build/')
    .setManifestKeyPrefix('build/')
    .enableReactPreset()
    .addEntry('app', './assets/app.js')
    .addEntry('register', './assets/register.jsx')
    .addEntry('trackList', './assets/trackList.jsx')
    .addEntry('personal_best_ajouter', './assets/personalBestAjouter.jsx')
    .addEntry('compareTimes', './assets/compareTimes.jsx')
    .addEntry('userDashboard', './assets/userDashboard.jsx')
    .addEntry('userProfile', './assets/userProfile.jsx')
    .addEntry('trackDashboard', './assets/trackDashboard.jsx')
    .addEntry('adminPersonalBestList', './assets/pbListAdmin.jsx')
    .addEntry('adminUserList', './assets/userListAdmin.jsx')
    .enableSingleRuntimeChunk()
    .enableSourceMaps(!Encore.isProduction())
    .enableVersioning(Encore.isProduction())
    .configureDefinePlugin(options => {
        options['process.env.API_BASE'] = JSON.stringify(
            Encore.isProduction() ? '/mariokartworld/public' : ''
        );
    })
;

export default Encore.getWebpackConfig();