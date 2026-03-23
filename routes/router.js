const router = require('express').Router();
// const database = include('databaseConnection');
// const dbModel = include('databaseAccessLayer');
//const dbModel = include('staticData');
const bcrypt = require('bcrypt');
const userModel = include('models/web_user');
const petModel  = include('models/pet');

// ── GET / ─ show all web users ────────────────────────────────────────────────
router.get('/', async (req, res) => {
    console.log("page hit");
    try {
        const users = await userModel.findAll({
            attributes: ['web_user_id', 'first_name', 'last_name', 'email']
        });
        if (users === null) {
            res.render('error', {message: 'Error connecting to MySQL'});
            console.log("Error connecting to userModel");
        } else {
            console.log(users);
            res.render('index', {allUsers: users});
        }
    } catch (ex) {
        res.render('error', {message: 'Error connecting to MySQL'});
        console.log("Error connecting to MySQL");
        console.log(ex);
    }
});

// ── POST /addUser ─ insert a new user ─────────────────────────────────────────
router.post('/addUser', async (req, res) => {
    try {
        console.log("form submit");
        const password_hash = await bcrypt.hash(req.body.password, 12);
        let newUser = userModel.build({
            first_name:    req.body.first_name,
            last_name:     req.body.last_name,
            email:         req.body.email,
            password_hash: password_hash
        });
        await newUser.save();
        res.redirect("/");
    } catch (ex) {
        res.render('error', {message: 'Error connecting to MySQL'});
        console.log("Error connecting to MySQL");
        console.log(ex);
    }
});

// ── GET /deleteUser ─ delete a user by id ────────────────────────────────────
router.get('/deleteUser', async (req, res) => {
    try {
        console.log("delete user");
        let userId = req.query.id;
        if (userId) {
            console.log("userId: " + userId);
            let deleteUser = await userModel.findByPk(userId);
            console.log("deleteUser: ");
            console.log(deleteUser);
            if (deleteUser !== null) {
                await deleteUser.destroy();
            }
        }
        res.redirect("/");
    } catch (ex) {
        res.render('error', {message: 'Error connecting to MySQL'});
        console.log("Error connecting to MySQL");
        console.log(ex);
    }
});

// ── GET /pets ─ show all pets ─────────────────────────────────────────────────
router.get('/pets', async (req, res) => {
    console.log("pets page hit");
    try {
        const pets = await petModel.findAll({
            attributes: ['pet_id', 'name']
        });
        if (pets === null) {
            res.render('error', {message: 'Error connecting to MySQL'});
        } else {
            console.log(pets);
            res.render('pets', {allPets: pets});
        }
    } catch (ex) {
        res.render('error', {message: 'Error connecting to MySQL'});
        console.log("Error connecting to MySQL");
        console.log(ex);
    }
});

// ── GET /showPets ─ show pets belonging to a specific user ───────────────────
router.get('/showPets', async (req, res) => {
    console.log("page hit");
    try {
        let userId = req.query.id;
        const user = await userModel.findByPk(userId);
        if (user === null) {
            res.render('error', {message: 'Error connecting to MySQL'});
            console.log("Error connecting to userModel");
        } else {
            let pets = await user.getPets();
            console.log(pets);
            // getOwner() is only safe when there is at least one pet
            if (pets.length > 0) {
                let owner = await pets[0].getOwner();
                console.log(owner);
            }
            res.render('pets', {allPets: pets});
        }
    } catch (ex) {
        res.render('error', {message: 'Error connecting to MySQL'});
        console.log("Error connecting to MySQL");
        console.log(ex);
    }
});

module.exports = router;
