import Link from "../models/Link.js";

// Utility: random 6–8 char alphanumeric code
function generateCode(len = 6) {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    let s = "";
    for (let i = 0; i < len; i++) {
        s += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return s;
}

function isValidUrl(url) {
    try {
        const u = new URL(url);
        return u.protocol === "http:" || u.protocol === "https:";
    } catch {
        return false;
    }
}

function isValidCode(code) {
    return /^[A-Za-z0-9]{6,8}$/.test(code);
}

// Create link
export const createLink = async (req, res) => {
    try {
        const { url, code } = req.body;

        if (!url || !isValidUrl(url)) {
            return res.status(400).json({ ok: false, message: "Invalid URL" });
        }

        let shortCode = code;

        // If custom code provided → validate
        if (shortCode) {
            if (!isValidCode(shortCode)) {
                return res
                    .status(400)
                    .json({ ok: false, message: "Code must be 6–8 alphanumeric" });
            }

            const exists = await Link.findOne({ code: shortCode });
            if (exists) {
                return res
                    .status(409)
                    .json({ ok: false, message: "Code already exists" });
            }
        } else {
            // Auto generate unique code
            while (true) {
                const tmp = generateCode(6);
                const exists = await Link.findOne({ code: tmp });
                if (!exists) {
                    shortCode = tmp;
                    break;
                }
            }
        }

        const newLink = await Link.create({
            code: shortCode,
            target_url: url,
        });

        res.status(201).json({
            ok: true,
            link: {
                ...newLink._doc,
                shortUrl: `${process.env.BASE_URL}/${newLink.code}`,
            },
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ ok: false, message: "Server error" });
    }
};

// Get all links
export const getAllLinks = async (req, res) => {
    try {
        const { q } = req.query; // search

        let filter = {};
        if (q) {
            filter = { $or: [{ code: new RegExp(q, "i") }, { target_url: new RegExp(q, "i") }] };
        }

        const links = await Link.find(filter).sort({ createdAt: -1 });

        const response = links.map((l) => ({
            ...l._doc,
            shortUrl: `${process.env.BASE_URL}/${l.code}`,
        }));

        res.json({ ok: true, links: response });
    } catch (err) {
        res.status(500).json({ ok: false, message: "Server error" });
    }
};

// Get stats for one code
export const getStats = async (req, res) => {
    try {
        const { code } = req.params;

        if (!isValidCode(code)) {
            return res.status(400).json({ ok: false, message: "Invalid code format" });
        }

        const link = await Link.findOne({ code });
        if (!link) {
            return res.status(404).json({ ok: false, message: "Not found" });
        }

        res.json({
            ok: true,
            link: {
                ...link._doc,
                shortUrl: `${process.env.BASE_URL}/${link.code}`,
            },
        });
    } catch (err) {
        res.status(500).json({ ok: false, message: "Server error" });
    }
};

// Delete link
export const deleteLink = async (req, res) => {
    try {
        const { code } = req.params;

        const deleted = await Link.findOneAndDelete({ code });
        if (!deleted) {
            return res.status(404).json({ ok: false, message: "Code not found" });
        }

        res.json({ ok: true, message: "Deleted successfully" });
    } catch (err) {
        res.status(500).json({ ok: false, message: "Server error" });
    }
};

// Redirect Logic
export const redirectCode = async (req, res) => {
    try {
        const { code } = req.params;

        const link = await Link.findOne({ code });
        if (!link) {
            return res.status(404).send("Short URL not found");
        }

        // Update click count + last clicked
        link.total_clicks += 1;
        link.last_clicked_at = new Date();
        await link.save();

        return res.redirect(302, link.target_url);
    } catch (err) {
        res.status(500).send("Server error");
    }
};
