"use strict";
var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
Object.defineProperty(exports, "__esModule", { value: true });
var cheerio_1 = require("cheerio");
var fetch_1 = require("@libs/fetch");
var DavarScans = /** @class */ (function () {
    function DavarScans() {
        this.id = 'DavarScans';
        this.name = 'Davar Scans';
        this.icon = 'siteNotAvailable.png';
        this.site = 'https://www.davarscans.com/';
        this.version = '1.0.0';
        this.filters = undefined;
    }
    DavarScans.prototype.absoluteUrl = function (path) {
        if (!path)
            return undefined;
        try {
            return new URL(path, this.site).href;
        }
        catch (_a) {
            return path;
        }
    };
    DavarScans.prototype.parseNovelsList = function (cheerio) {
        var _this = this;
        return cheerio('article.series-card')
            .map(function (_, el) {
            var _a, _b;
            var card = cheerio(el);
            var link = card.find('a.card-cover-link').first();
            var path = ((_a = link.attr('href')) === null || _a === void 0 ? void 0 : _a.trim()) || '';
            var name = card.find('h3 a').first().text().trim() ||
                ((_b = link.attr('aria-label')) === null || _b === void 0 ? void 0 : _b.replace(/^Open\s+/, '')) ||
                link.find('strong').text().trim();
            var cover = _this.absoluteUrl(card.find('.book-cover img').attr('src'));
            return {
                name: name,
                path: path,
                cover: cover,
            };
        })
            .get()
            .filter(function (novel) { return novel.name && novel.path; });
    };
    DavarScans.prototype.popularNovels = function (page) {
        return __awaiter(this, void 0, void 0, function () {
            var url, result, body;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        url = new URL('novels/browse', this.site);
                        url.searchParams.set('type', 'novel');
                        if (page > 1) {
                            url.searchParams.set('page', String(page));
                        }
                        return [4 /*yield*/, (0, fetch_1.fetchApi)(url.href)];
                    case 1:
                        result = _a.sent();
                        return [4 /*yield*/, result.text()];
                    case 2:
                        body = _a.sent();
                        return [2 /*return*/, this.parseNovelsList((0, cheerio_1.load)(body))];
                }
            });
        });
    };
    DavarScans.prototype.searchNovels = function (searchTerm, page) {
        return __awaiter(this, void 0, void 0, function () {
            var url, result, body;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        url = new URL('novels/browse', this.site);
                        url.searchParams.set('type', 'novel');
                        url.searchParams.set('q', searchTerm);
                        if (page > 1) {
                            url.searchParams.set('page', String(page));
                        }
                        return [4 /*yield*/, (0, fetch_1.fetchApi)(url.href)];
                    case 1:
                        result = _a.sent();
                        return [4 /*yield*/, result.text()];
                    case 2:
                        body = _a.sent();
                        return [2 /*return*/, this.parseNovelsList((0, cheerio_1.load)(body))];
                }
            });
        });
    };
    DavarScans.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var result, body, cheerio, novel, statusTags, chapters, chapterPage, visitedPages, hasNextPage, nextPath, nextUrl, nextResult, nextBody;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)(this.absoluteUrl(novelPath))];
                    case 1:
                        result = _a.sent();
                        return [4 /*yield*/, result.text()];
                    case 2:
                        body = _a.sent();
                        cheerio = (0, cheerio_1.load)(body);
                        novel = {
                            path: novelPath,
                            name: cheerio('h1').first().text().trim(),
                            cover: this.absoluteUrl(cheerio('.detail-cover img').attr('src')),
                            author: cheerio('.series-author').first().text().trim(),
                            summary: cheerio('.series-synopsis').text().trim(),
                            genres: cheerio('.series-genre-tags a')
                                .map(function (_, el) { return cheerio(el).text().trim(); })
                                .get()
                                .join(', '),
                            chapters: [],
                        };
                        statusTags = cheerio('.series-tags span')
                            .map(function (_, el) { return cheerio(el).text().trim(); })
                            .get();
                        if (statusTags.some(function (tag) { return /completado|completed|finished/i.test(tag); })) {
                            novel.status = 'Completed';
                        }
                        else if (statusTags.some(function (tag) { return /ongoing|en curso/i.test(tag); })) {
                            novel.status = 'Ongoing';
                        }
                        chapters = [];
                        chapterPage = cheerio;
                        visitedPages = new Set([this.absoluteUrl(novelPath)]);
                        hasNextPage = true;
                        _a.label = 3;
                    case 3:
                        if (!hasNextPage) return [3 /*break*/, 6];
                        chapterPage('a.chapter-row').each(function (_, el) {
                            var _a;
                            var row = chapterPage(el);
                            var path = ((_a = row.attr('href')) === null || _a === void 0 ? void 0 : _a.trim()) || '';
                            var name = row.find('.chapter-name strong').text().trim() || row.text().trim();
                            var releaseTime = row.find('time').attr('datetime');
                            var numberText = row.find('.chapter-number').text().trim();
                            var chapterNumber = parseInt(numberText, 10);
                            if (path && name) {
                                chapters.push(__assign(__assign({ name: name, path: path }, (releaseTime ? { releaseTime: releaseTime } : {})), (Number.isFinite(chapterNumber) ? { chapterNumber: chapterNumber } : {})));
                            }
                        });
                        nextPath = chapterPage('a.chapter-page-next[rel="next"]').attr('href');
                        if (!nextPath) {
                            hasNextPage = false;
                            return [3 /*break*/, 6];
                        }
                        nextUrl = this.absoluteUrl(nextPath);
                        if (visitedPages.has(nextUrl))
                            return [3 /*break*/, 6];
                        visitedPages.add(nextUrl);
                        return [4 /*yield*/, (0, fetch_1.fetchApi)(nextUrl)];
                    case 4:
                        nextResult = _a.sent();
                        return [4 /*yield*/, nextResult.text()];
                    case 5:
                        nextBody = _a.sent();
                        chapterPage = (0, cheerio_1.load)(nextBody);
                        return [3 /*break*/, 3];
                    case 6:
                        novel.chapters = chapters.reverse();
                        return [2 /*return*/, novel];
                }
            });
        });
    };
    DavarScans.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var result, body, cheerio;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)(this.absoluteUrl(chapterPath))];
                    case 1:
                        result = _a.sent();
                        return [4 /*yield*/, result.text()];
                    case 2:
                        body = _a.sent();
                        cheerio = (0, cheerio_1.load)(body);
                        return [2 /*return*/, cheerio('article.novel-sheet > p')
                                .map(function (_, el) { var _a; return ((_a = cheerio(el).html()) === null || _a === void 0 ? void 0 : _a.trim()) || ''; })
                                .get()
                                .filter(Boolean)
                                .join('<br><br>')];
                }
            });
        });
    };
    return DavarScans;
}());
exports.default = new DavarScans();
