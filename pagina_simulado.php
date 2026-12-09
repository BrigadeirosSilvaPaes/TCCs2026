<!DOCTYPE html>
<html lang="pt-br">
<head>
    <meta charset ="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Simulado ENEM - Matemática</title>
    <style>
        body { font-family: Arial, sans-serif; background-color: #f4f6f9; color: #333; margin: 0; padding: 20px; }
        .container { max-width: 800px; margin: 0 auto; background-color: #ffffff; padding: 25px; border-radius: 8px; box-shadow: 0 3px 6px rgba(0, 0, 0, 0.08); border-left: 5px solid #3498db; }
        .filtro-ano {display: flex; flex-direction: column; align-items: center; justify-content: center; margin: 25px auto 0; width: fit-content; }
        .filtro-ano label {font-size: 16px; color: #536b8d; margin-bottom: 8px; }
        .filtro-ano select {padding: 10px 15px; border: 1px solid #619bff; border-radius: 6px; background-color: white; color: #536b8d; font-size: 15px; cursor: pointer; }
        .filtro-ano select:focus { border-color: #3498db; }
        .questao { background: transparent; padding: 10px 0 30px 0; margin-bottom: 30px; border-left: none; box-shadow: none; text-align: center; display: block; border-bottom: 1px dashed #eee; }
        .questao:last-of-type {border-bottom: none;}
        .questao h3 { color: #2c3e50; margin-top: 0; margin-bottom: 15px; }
        .enunciado { line-height: 1.6; margin-bottom: 20px; font-size: 16px; text-align: left; }
        .alternativas { display: flex; flex-direction: column; gap: 10px; align-items: center; width: 100%; }
        .alternativas label { display: block; padding: 12px 15px; background: #fdfdfd; border: 1px solid #ddd; border-radius: 6px; cursor: pointer; transition: all 0.2s ease; max-width: 600px; width: 100%; text-align: left; }
        .alternativas label:hover { background: #f1f2f6; border-color: #3498db; }
        .alternativas input { margin-right: 12px; transform: scale(1.1); }
        .btn-enviar { display: block; width: 100%; max-width: 280px; margin: 40px auto; padding: 15px; background-color: #3498db; color: white; border: none; font-size: 18px; font-weight: bold; border-radius: 6px; cursor: pointer; text-align: center; }
        .btn-enviar:hover { background-color: #2980b9; }
    </style>
</head>
<body>

    <div class="container">
        <header style="text-align: center; margin-bottom: 30px;">
            <h1>Prova de Matemática Iniciada</h1>
            <p>Selecione uma alternativa para cada questão e clique no botão ao final.</p>
        </header>

        <form action="correcao.php" method="POST">
            
            <?php foreach ($questoes as $questao): ?>
                
                <div class="questao">
                    <h3>Questão <?php echo htmlspecialchars($questao['numero']); ?></h3>
                    
                    <div class="enunciado">
                        <?php echo $questao['enunciado']; ?>
                    </div>
                                        
                    <div class="alternativas">
                        <label>
                            <input type="radio" name="respostas[<?php echo $questao['id']; ?>]" value="A" required> 
                            <strong>A)</strong> <?php echo $questao['alt_a']; ?>
                        </label>
                        <label>
                            <input type="radio" name="respostas[<?php echo $questao['id']; ?>]" value="B"> 
                            <strong>B)</strong> <?php echo $questao['alt_b']; ?>
                        </label>
                        <label>
                            <input type="radio" name="respostas[<?php echo $questao['id']; ?>]" value="C"> 
                            <strong>C)</strong> <?php echo $questao['alt_c']; ?>
                        </label>
                        <label>
                            <input type="radio" name="respostas[<?php echo $questao['id']; ?>]" value="D"> 
                            <strong>D)</strong> <?php echo $questao['alt_d']; ?>
                        </label>
                        <label>
                            <input type="radio" name="respostas[<?php echo $questao['id']; ?>]" value="E"> 
                            <strong>E)</strong> <?php echo $questao['alt_e']; ?>
                        </label>
                    </div>
                </div>

            <?php endforeach; ?>

            <?php if (empty($questoes)): ?>
                <p style="text-align: center; color: #e74c3c; font-weight: bold; margin: 40px 0;">Nenhuma questão encontrada para o ano selecionado.</p>
            <?php else: ?>
                <button type="submit" class="btn-enviar">Finalizar e Corrigir com IA</button>
            <?php endif; ?>
        </form>
    </div>
  </body>
</html>