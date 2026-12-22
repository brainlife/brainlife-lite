import axios from 'axios';

/** For S3, presigned links and other sites. It never sends the user's token. */
const plainHttp = axios.create({
    // Axios's fetch adapter sets a User-Agent, which makes Firefox send a CORS preflight that some servers refuse.
    headers: { 'User-Agent': false },
});

export default plainHttp;
