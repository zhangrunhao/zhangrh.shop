# 在 WezTerm 里 Shift + 单击文件链接，怎么让 VS Code 把项目也打开？

> **摘要：** 点软链接下面的 `SKILL.md`，我想打开它实际所在的 Git 项目。可点 Pi 临时写在 `/tmp` 下的 JS 文件，我又想打开当前终端里的项目。

我在 Mac 上用 WezTerm 跑 AI 编程助手 Pi。Pi 写完一个 JS 文件，我点了下 `write` 后面的文件名，结果给我打开了个浏览器。

之前问过 Pi，改了我自己写的 Skill，能不能点一下 `SKILL.md`，就在 VS Code 里打开 `personal-skills` 这个项目，再打开对应的文件？

这次直接给 Pi 截了张图。把目录名简化了下，留两行：

```text
write /tmp/paragraph-test.ABC123/editor.js

…

~/projects/notes (main)
```

> 比如说这里，我一点应该在 VS Code 里打开这个项目，然后打开这个文件，而不是在浏览器里打开。

回头看了下，问了两遍，说的「这个项目」还不是一回事。

- 点 `SKILL.md`，想打开的是这个文件所在的 Git 项目，跟我在哪个目录下启动 Pi 没关系。
- 点 `editor.js`，我想打开的是截图最下面的 `notes`。这个 JS 是 Pi 为了跑测试临时写的，压根就不在 `notes` 里。

## 每次都打开当前目录行不行？

平时用 `code .` 打开当前目录，[后面还可以跟个文件名](https://code.visualstudio.com/docs/configure/command-line)。如果当前目录是 `~/projects/notes`，打开截图里的文件可以这么写：

```bash
code . /tmp/paragraph-test.ABC123/editor.js
```

那我还在 `notes` 目录下，点的是 `SKILL.md` 呢？

```bash
code . ~/.agents/skills/example/SKILL.md
```

这样文件是对的，左边打开的项目就不对了，还是 `notes`。

我把自己写的几个 Skill 放到了 `personal-skills` 项目里，然后把每个 Skill 的目录软链接到 `~/.agents/skills` 下。得先看下这个文件实际在哪儿。

```bash
realpath ~/.agents/skills/example/SKILL.md
# /Users/me/projects/personal-skills/skills/example/SKILL.md

git -C /Users/me/projects/personal-skills/skills/example rev-parse --show-toplevel
# /Users/me/projects/personal-skills
```

这次给 `code` 传的第一个参数就应该是 `personal-skills` 的路径。

那刚才的 `editor.js` 呢？从它所在的临时目录往上找，找不到 Git 仓库。这个时候才从当前窗格的工作目录往上找。如果两边都找不到，就只打开文件。

## Pi 回复里的链接和 `write` 后面的链接

之前让 Pi 生成了一张封面，点回复里的「查看原图（1080 × 1440）」，没反应。查这个问题的时候，正好看了下点链接以后 Pi 做了什么。

当时的链接类似这样：

```markdown
[查看原图](materials/cover.png)
```

Pi 就是在 `notes` 下启动的，图片也在 `notes/materials` 下，为什么找不到？

让 Pi 查了下它自己的源码。我用的是 Pi `1.10.0`，全屏模式下点击链接，最后会调到 `open-browser.js`：

```js
// 在 macOS 上，这次的 cmd 是 "open"，args 是 ["materials/cover.png"]
spawn(cmd, args, { stdio: "ignore", detached: true, cwd: "/" })
```

`cwd` 给的是 `/`。也就是 Pi 在 `notes` 下跑，`open` 却是在根目录下执行的。把这次调用拿出来单独执行：

```bash
(cd / && open materials/cover.png)
# The file /materials/cover.png does not exist.
```

`stdio` 又给了个 `ignore`，所以点完连这句报错也没看到。

换成下面的地址，再从根目录执行 `open`，图片就能打开了。

```markdown
[查看原图](file:///Users/me/projects/notes/materials/cover.png)
```

然后让 Pi 在 `~/.pi/agent/AGENTS.md` 里加了条规则：回复里给本地文件加链接，先确认文件存在，再用 `file:///` 开头的绝对路径。当前会话执行下 `/reload`。

那这条规则管得了 `write` 后面的链接吗？

管不了。上面那条规则约定的是 AI 怎么写回复。`write` 后面的链接是 Pi 显示工具执行记录时自己加的，在 `render-utils.js` 里：

```js
const absolutePath = resolvePath(rawPath, cwd);
return hyperlink(styledText, pathToFileURL(absolutePath).href);
```

这里的 `cwd` 是项目目录，生成链接的时候就把路径转成了绝对路径。后面 `open` 在哪个目录下执行都能找到 `editor.js`。

那我把 `.js` 文件的默认打开方式改成 VS Code 行不行？

还是少了个参数。传过去的只有 `/tmp/paragraph-test.ABC123/editor.js`。VS Code 怎么知道我在 `notes` 下面跑的 Pi？

## 为什么多按一个 Shift

我本来想直接单击。Pi 建议写个全局扩展，但这个版本没有给扩展提供接管链接点击的接口，还得依赖 Pi 内部的实现。

当时我又问了句：

> 会不会太复杂？如果是 WezTerm 自定义链接处理，Shift + 单击文件，这个方案呢？

Pi 全屏模式下会接管鼠标事件。WezTerm 有个配置叫 [bypass_mouse_reporting_modifiers](https://wezterm.org/config/lua/config/bypass_mouse_reporting_modifiers.html)，默认值是 `SHIFT`。按住 Shift 再点，这次点击就不传给 Pi 了。

再看 WezTerm 的 [open-uri](https://wezterm.org/config/lua/window-events/open-uri.html) 事件，回调里除了 `uri`，还有个 `pane`，也就是点链接的那个窗格。

- `uri` 里有 `/tmp/paragraph-test.ABC123/editor.js`。
- [`pane:get_current_working_dir()`](https://wezterm.org/config/lua/pane/get_current_working_dir.html) 能取到这个窗格的工作目录，刚好是 `~/projects/notes`。

刚才缺的那个目录，在 `pane` 里就能拿到。最后没写 Pi 扩展，按住 Shift 单击，在 WezTerm 的这个回调里调 `code`。

## WezTerm 配置

我用的 WezTerm 版本是 `20241205-083533-6f375e29`。先备份下 `~/.wezterm.lua`，再看下几个命令的路径：

```bash
if [ -f ~/.wezterm.lua ]; then
  cp -p ~/.wezterm.lua ~/.wezterm.lua.bak-$(date +%Y%m%d-%H%M%S)
fi

command -v code
command -v git
command -v realpath
```

如果找不到 `code`，在 VS Code 里按 `Cmd + Shift + P`，执行 `Shell Command: Install 'code' command in PATH`。

下面是这次让 Pi 加的配置，命令路径换成自己机器上的。已经有 `~/.wezterm.lua` 的话，只拷贝 `-- Shift` 到最后一个 `end)` 这段，放到 `return config` 前面。老版本的 WezTerm 如果没有 [URL 的 `file_path` 属性](https://wezterm.org/config/lua/wezterm.url/Url.html)，需要先升级。

```lua
local wezterm = require 'wezterm'
local config = wezterm.config_builder()

-- Shift + 单击本地代码或文档：在 VS Code 中打开项目和文件。
local code_ext = {}
for ext in ([[
  md markdown mdx lua js jsx mjs cjs ts tsx vue svelte html css scss less
  py go rs java kt swift dart c h cpp hpp rb php sh zsh bash sql json jsonc yaml yml toml xml
]]):gmatch('%S+') do code_ext[ext] = true end

local function git_root(dir)
  local ok, root = wezterm.run_child_process { '/usr/bin/git', '-C', dir, 'rev-parse', '--show-toplevel' }
  if ok then return root:match('[^\n]+') end
end

wezterm.on('open-uri', function(window, pane, uri)
  if not uri:match('^file:///') or not window:keyboard_modifiers():find('SHIFT') then return end
  local path = wezterm.url.parse(uri).file_path
  if not code_ext[path:lower():match('%.(%w+)$')] then return end

  local ok, real = wezterm.run_child_process { '/bin/realpath', path }
  if not ok then return end
  path = real:gsub('\n$', '')

  local cwd = pane:get_current_working_dir()
  -- SKILL.md 在第一步就找到了 personal-skills，后面的 git_root 不会执行
  -- editor.js 在 /tmp 下找不到仓库，才会去当前窗格的目录下找
  local root = git_root(path:match('^(.*/)')) or (cwd and git_root(cwd.file_path))

  local args = { '/usr/local/bin/code', path }
  -- 两边都找不到项目，就只打开文件
  if root then table.insert(args, 2, root) end
  wezterm.background_child_process(args)
  return false  -- 已经调了 code，不用 WezTerm 再按默认方式打开一次
end)

return config
```

如果按住 Shift 点「查看原图」，`png` 不在 `code_ext` 里，直接 `return`，还是用系统默认应用打开。

## 在两个项目里点同一个文件

保存配置后，WezTerm 没自动重载的话，按 `Cmd + R`。

如果想单独试下这个配置，不用启动 Pi。分别在两个 Git 项目下执行下面的命令，按住 Shift 点一下打印出来的「打开 WezTerm 配置」。这里用的是 [OSC 8 超链接](https://wezterm.org/hyperlinks.html)，直接 `echo` 一个文件路径跟这个不一样。

```bash
printf '\033]8;;file://%s/.wezterm.lua\033\\打开 WezTerm 配置\033]8;;\033\\\n' "$HOME"
```

我让 Pi 模拟了这两次点击，没启动 VS Code，把最后一步换成了打印参数。我的 `~/.wezterm.lua` 不在 Git 仓库里，所以点的是同一个文件，前面跟的项目却不一样。目录名简化了下：

```bash
# 在 notes 下点
code ~/projects/notes ~/.wezterm.lua

# 在 personal-skills 下点
code ~/projects/personal-skills ~/.wezterm.lua
```

然后只把点的文件换成软链接下面的 `SKILL.md`。这次两边传给 `code` 的参数一样：

```bash
code ~/projects/personal-skills ~/projects/personal-skills/skills/example/SKILL.md
```
