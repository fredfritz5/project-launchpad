
# Shared hosting review

The build emits static files under dist. Preview is designed for the root of a domain. Upload the generated site and hidden .htaccess file to the verified document root for a staging evaluation. Apache must permit DirectoryIndex, mod_rewrite and the relevant AllowOverride options. mod_headers adds an indexing header when available. The review HTML and robots.txt also disable indexing. Test direct navigation, refresh, hidden-file upload, TLS and correct MIME types on the actual hosting account.

Known public pages have directory index files. The fallback rewrites non-file, non-directory paths to preview-shell.html. Unknown client paths show the helpful fallback screen and may return HTTP 200 through the rewrite. Configure true HTTP 404 responses for unknown public URLs when a production route manifest is available.

The hosting account has not been verified. Confirm Namecheap plan capabilities, Apache directives, document root, cPanel Node support, runtime version, database limits and backups before choosing a production backend deployment. The static frontend needs no persistent worker or Node runtime. No hosting was purchased or configured.

Namecheap documents static React and Vite deployment with Apache configuration and offers a cPanel-managed Node.js option on shared hosting. Confirm the account-specific Node.js versions and resource limits before committing to a backend.

- [Namecheap React and Vite deployment guide](https://www.namecheap.com/support/knowledgebase/article.aspx/10686/29/how-to-deploy-reactjs-vitejs-react-native-and-nextjs-applications-in-cpanel/)
- [Namecheap shared hosting Node.js guide](https://www.namecheap.com/support/knowledgebase/article/10853/27/how-to-host-a-nodejs-app-on-shared-hosting-cpanel/)
