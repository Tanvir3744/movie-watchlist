import crypto from 'node:crypto';
import {prisma} from "../config/db.js";

const SESSION_COOKIE_NAME = "sid";

const authMiddleware = async (req, res, next) => {
    try{
        const sessionToken = req.cookies[SESSION_COOKIE_NAME];
        if(!sessionToken){
            return res.status(401).json({message: "unauthorized user"});
        };

        const sessionTokenHash = crypto.createHash("sha256").update(sessionToken).digest("hex");

        const session = await prisma.session.findUnique({
            where: {tokenHash: sessionTokenHash},
            include: {user: true}
        });

        if(!session || session.expiresAt < new Date()){
            return res.status(401).json({message: "unauthorized user"});
        };

        req.user = session.user;
        next()
        
    }
    catch(error){
        console.error(error)
        return res.status(500).json({message: "internal server error"});
    }
}

export default authMiddleware;